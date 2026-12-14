import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "./db";
import {
  assertSameOrigin,
  cookie,
  issueSession,
  requireOwner,
} from "./security";
import {
  ENQUIRY_PHOTO_KEY,
  imageLimit,
  inspectImage,
  publicGalleryKey,
  signEnquiryPhotos,
  supabaseStorage,
} from "./storage";

const json = (
  body: unknown,
  statusCode = 200,
  headers: Record<string, string> = {},
) =>
  new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
const fail = (message: string, status = 400) =>
  json({ error: message }, status);
const materialSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(1000).default(""),
  category: z.string().trim().max(80).default("Other"),
  image_url: z.string().url().nullable().optional(),
  active: z.boolean().default(true),
});
const priceSchema = z.object({
  price_per_kg: z.coerce.number().positive().max(1000000),
});
const enquirySchema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{8,20}$/),
  address: z.string().trim().min(5).max(500),
  area: z.string().trim().min(2).max(100),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
  material_ids: z.array(z.coerce.number().int().positive()).min(1).max(20),
  other_material: z.string().trim().max(150).optional(),
  approx_quantity_kg: z.coerce.number().positive().max(1000000),
  preferred_pickup_date: z.string().date().optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional(),
  photo_url: z.string().regex(ENQUIRY_PHOTO_KEY).optional(),
});
const statusSchema = z.object({
  status: z.enum([
    "new",
    "pending",
    "contacted",
    "scheduled",
    "completed",
    "cancelled",
  ]),
});
// Keep the latest price per material in a derived table. TiDB does not allow
// subqueries in JOIN ON conditions; id is the stable tiebreaker when
// multiple prices share the same created_at timestamp.
const latestPriceJoin = `LEFT JOIN (
  SELECT ranked_price.material_id, ranked_price.price_per_kg, ranked_price.created_at
  FROM (
    SELECT price_rows.material_id, price_rows.price_per_kg, price_rows.created_at,
      ROW_NUMBER() OVER (
        PARTITION BY price_rows.material_id
        ORDER BY price_rows.created_at DESC, price_rows.id DESC
      ) AS price_rank
    FROM prices AS price_rows
  ) AS ranked_price
  WHERE ranked_price.price_rank = 1
) AS p ON p.material_id = m.id`;
const enquiryMaterialsJoin = `LEFT JOIN (
  SELECT enquiry_id,
    GROUP_CONCAT(material_name_snapshot ORDER BY id SEPARATOR ', ') AS materials
  FROM enquiry_materials
  GROUP BY enquiry_id
) AS em ON em.enquiry_id = e.id`;
function whatsAppLink(numberValue: string | undefined, message: string) {
  const digits = (numberValue || "").replace(/\D/g, "");
  if (!digits) return null;
  const number = digits.startsWith("91") ? digits : `91${digits}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
async function acceptImage(file: FormDataEntryValue | null): Promise<
  | {
      ok: true;
      file: File;
      bytes: Uint8Array;
      image: NonNullable<ReturnType<typeof inspectImage>>;
    }
  | { ok: false; error: string }
> {
  if (!(file instanceof File))
    return { ok: false, error: "Choose an image to upload." };
  const limit = imageLimit();
  if (file.size <= 0 || file.size > limit)
    return {
      ok: false,
      error: `Image must be ${Math.floor(limit / 1048576)} MB or smaller.`,
    };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = inspectImage(bytes);
  if (!image || file.type !== image.contentType)
    return {
      ok: false,
      error: "The file must be a valid JPEG, PNG, or WebP image.",
    };
  return { ok: true, file, bytes, image };
}
async function notify(enquiryId: number, payload: Record<string, string>) {
  let state: "sent" | "failed" = "failed";
  let providerId: string | null = null;
  let errorCode: string | null = null;
  try {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)
      throw new Error("EMAIL_NOT_CONFIGURED");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [process.env.EMAIL_TO || "ranidilli1970@gmail.com"],
        subject: `Website pickup enquiry — ${payload.name}`,
        text: Object.entries(payload)
          .map(([k, v]) => `${k}: ${v}`)
          .join("\n"),
      }),
    });
    const data: any = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.name || `HTTP_${response.status}`);
    state = "sent";
    providerId = data.id || null;
  } catch (e) {
    errorCode =
      e instanceof Error ? e.message.slice(0, 100) : "EMAIL_DELIVERY_FAILED";
  }
  try {
    await db().execute(
      "INSERT INTO email_delivery_logs(enquiry_id,provider,status,provider_message_id,error_code) VALUES(?,?,?,?,?)",
      [enquiryId, "resend", state, providerId, errorCode],
    );
  } catch (e) {
    console.error("Could not log email status", e);
  }
}
async function route(request: Request, context: Context) {
  const path = new URL(request.url).pathname
    .replace(/^\/api\/?/, "")
    .replace(/\/$/, "")
    .split("/")
    .filter(Boolean);
  const method = request.method;
  if (method !== "GET") assertSameOrigin(request);
  if (method === "POST" && path.join("/") === "enquiry-photo") {
    const declaredSize = Number(request.headers.get("content-length") || 0);
    if (declaredSize > imageLimit() + 65536)
      return fail("Image must be 5 MB or smaller.", 413);
    const ip = context.ip || "unknown";
    const key = `photo:${ip}`;
    const now = Date.now();
    const limits = ((globalThis as any).__limits ||= {});
    for (const [limitKey, value] of Object.entries(limits)) {
      if (!(value as any)?.until || (value as any).until <= now)
        delete limits[limitKey];
    }
    const b = limits[key];
    if (b && b.until > now && b.count >= 5)
      return fail("Please wait before uploading another image.", 429);
    limits[key] =
      b && b.until > now
        ? { until: b.until, count: b.count + 1 }
        : { until: now + 600000, count: 1 };
    (globalThis as any).__limits = limits;
  }
  const pool = db();
  if (path.join("/") === "public" && method === "GET") {
    const [materials] = await pool.query<any[]>(
      `SELECT m.id,m.name,m.slug,m.description,m.category,m.image_url,p.price_per_kg,p.created_at price_updated_at FROM materials AS m ${latestPriceJoin} WHERE m.active=1 ORDER BY m.sort_order,m.name`,
    );
    const [settings] = await pool.query<any[]>(
      "SELECT setting_key,setting_value FROM business_settings",
    );
    const [gallery] = await pool.query<any[]>(
      "SELECT id,image_url,caption,source_type FROM gallery_images WHERE active=1 ORDER BY sort_order,created_at DESC",
    );
    return json({
      materials,
      settings: Object.fromEntries(
        settings.map((x) => [x.setting_key, x.setting_value]),
      ),
      gallery,
    }, 200, { "cache-control": "public, max-age=15, stale-while-revalidate=15" });
  }
  if (path.join("/") === "enquiries" && method === "POST") {
    const ip = context.ip || "unknown";
    const key = `enquiry:${ip}`;
    const now = Date.now();
    const previous = ((globalThis as any).__limits ||= {});
    const bucket = previous[key];
    if (
      bucket &&
      bucket.until > now &&
      bucket.count >= Number(process.env.RATE_LIMIT_MAX_REQUESTS || 8)
    )
      return fail(
        "Please wait a few minutes before submitting another request.",
        429,
      );
    previous[key] =
      bucket && bucket.until > now
        ? { until: bucket.until, count: bucket.count + 1 }
        : { until: now + 600000, count: 1 };
    (globalThis as any).__limits = previous;
    let input: any;
    try {
      input = enquirySchema.parse(await request.json());
    } catch {
      return fail("Please check the form. All required fields must be valid.");
    }
    // Fetch the two business rules and selected active materials together,
    // avoiding separate TiDB round trips before the transaction.
    const [selectionRows] = await pool.query<any[]>(
      `SELECT s.setting_key,s.setting_value,m.id AS material_id,m.name AS material_name
       FROM business_settings AS s
       LEFT JOIN materials AS m ON m.active=1 AND m.id IN (?)
       WHERE s.setting_key IN ('pickup_minimum_kg','whatsapp')`,
      [input.material_ids],
    );
    const selectionSettings = Object.fromEntries(
      selectionRows.map((row) => [row.setting_key, row.setting_value]),
    );
    const minimumKg = Number(selectionSettings.pickup_minimum_kg);
    if (!Number.isFinite(minimumKg) || minimumKg <= 0)
      throw new Error("The pickup minimum is not configured correctly.");
    if (input.approx_quantity_kg < minimumKg)
      return fail(`Pickup quantity must be at least ${minimumKg} kg.`);
    const rows = [
      ...new Map(
        selectionRows
          .filter((row) => row.material_id !== null)
          .map((row) => [
            String(row.material_id),
            { id: row.material_id, name: row.material_name },
          ]),
      ).values(),
    ];
    if (rows.length !== input.material_ids.length)
      return fail("One or more selected materials are unavailable.");
    const conn = await pool.getConnection();
    let id: number;
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute<any>(
        "INSERT INTO enquiries(customer_name,phone,address,area,pincode,approx_quantity_kg,preferred_pickup_date,message,photo_url) VALUES(?,?,?,?,?,?,?,?,?)",
        [
          input.customer_name,
          input.phone,
          input.address,
          input.area,
          input.pincode,
          input.approx_quantity_kg,
          input.preferred_pickup_date || null,
          input.message || null,
          input.photo_url || null,
        ],
      );
      id = result.insertId;
      const enquiryMaterialRows = [
        ...rows.map((material: any) => [id, material.id, material.name]),
        ...(input.other_material ? [[id, null, input.other_material]] : []),
      ];
      if (enquiryMaterialRows.length) {
        const placeholders = enquiryMaterialRows.map(() => "(?,?,?)").join(",");
        await conn.execute(
          `INSERT INTO enquiry_materials(enquiry_id,material_id,material_name_snapshot) VALUES ${placeholders}`,
          enquiryMaterialRows.flat(),
        );
      }
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
    const notification = notify(id, {
      name: input.customer_name,
      phone: input.phone,
      address: `${input.address}, ${input.area} ${input.pincode}`,
      materials: [...rows.map((m: any) => m.name), input.other_material || ""]
        .filter(Boolean)
        .join(", "),
      quantity: `${input.approx_quantity_kg} kg`,
      pickup_date: input.preferred_pickup_date || "Not specified",
      message: input.message || "—",
    });
    if (typeof context.waitUntil === "function") context.waitUntil(notification);
    else await notification;
    const whatsappMessage = `Pickup request from ${input.customer_name}\nPhone: ${input.phone}\nAddress: ${input.address}, ${input.area} ${input.pincode}\nMaterials: ${[...rows.map((m: any) => m.name), input.other_material || ""].filter(Boolean).join(", ")}\nApprox. quantity: ${input.approx_quantity_kg} kg\nPreferred date: ${input.preferred_pickup_date || "Flexible"}\nMessage: ${input.message || "—"}`;
    return json(
      {
        id,
        whatsapp_url: whatsAppLink(selectionSettings.whatsapp, whatsappMessage),
      },
      201,
    );
  }
  if (path.join("/") === "auth/login" && method === "POST") {
    assertSameOrigin(request);
    const input = z
      .object({
        email: z.string().email(),
        password: z.string().min(1).max(200),
      })
      .safeParse(await request.json());
    if (!input.success) return fail("Email and password are required.");
    if (
      input.data.email.toLowerCase() !==
      String(process.env.ADMIN_EMAIL || "ranidilli1970@gmail.com").toLowerCase()
    )
      return fail("Email or password is incorrect.", 401);
    const [rows] = await pool.query<any[]>(
      "SELECT password_hash FROM admins WHERE email=? AND active=1 LIMIT 1",
      [input.data.email],
    );
    if (
      !rows.length ||
      !(await bcrypt.compare(input.data.password, rows[0].password_hash))
    )
      return fail("Email or password is incorrect.", 401);
    return json({ email: input.data.email }, 200, {
      "set-cookie": cookie(await issueSession(input.data.email)),
    });
  }
  if (path.join("/") === "enquiry-photo" && method === "POST") {
    const form = await request.formData();
    const checked = await acceptImage(form.get("file"));
    if (!checked.ok) return fail(checked.error);
    const { client, privateBucket } = supabaseStorage();
    const key = `enquiries/${crypto.randomUUID()}.${checked.image.extension}`;
    const { error } = await client.storage
      .from(privateBucket)
      .upload(key, checked.bytes, {
        contentType: checked.image.contentType,
        cacheControl: "3600",
        upsert: false,
      });
    if (error) throw error;
    return json({ path: key }, 201);
  }
  if (path.join("/") === "auth/logout" && method === "POST") {
    assertSameOrigin(request);
    return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
  }
  if (path.join("/") === "auth/me" && method === "GET") {
    try {
      return json({ email: await requireOwner(context) });
    } catch {
      return fail("Not signed in.", 401);
    }
  }
  if (path[0] === "admin") {
    await requireOwner(context);
    const section = path[1];
    if (section === "dashboard" && method === "GET") {
      const [[counts]]: any = await pool.query(
        `SELECT COUNT(*) total, SUM(status='new') new_count,SUM(status IN ('pending','contacted','scheduled')) pending_count,SUM(status='completed') completed_count FROM enquiries`,
      );
      const [recent] = await pool.query<any[]>(
        `SELECT e.*,em.materials FROM enquiries AS e ${enquiryMaterialsJoin} ORDER BY e.created_at DESC,e.id DESC LIMIT 8`,
      );
      return json({ counts, recent: await signEnquiryPhotos(recent) });
    }
    if (section === "enquiries" && method === "GET") {
      const q = new URL(request.url).searchParams;
      const status = q.get("status");
      const search = q.get("q");
      let sql = `SELECT e.*,em.materials FROM enquiries AS e ${enquiryMaterialsJoin} WHERE 1=1`;
      const args: any[] = [];
      if (status) {
        sql += " AND e.status=?";
        args.push(status);
      }
      if (search) {
        sql +=
          " AND (e.customer_name LIKE ? OR e.phone LIKE ? OR e.area LIKE ?)";
        args.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }
      sql += " ORDER BY e.created_at DESC,e.id DESC LIMIT 200";
      const [items] = await pool.query<any[]>(sql, args);
      return json({ items: await signEnquiryPhotos(items) });
    }
    if (
      section === "enquiries" &&
      path[2] &&
      path[3] === "photo" &&
      method === "DELETE"
    ) {
      const [rows] = await pool.query<any[]>(
        "SELECT photo_url FROM enquiries WHERE id=? LIMIT 1",
        [path[2]],
      );
      if (!rows.length) return fail("Enquiry not found.", 404);
      const photoPath = rows[0].photo_url;
      if (typeof photoPath === "string" && ENQUIRY_PHOTO_KEY.test(photoPath)) {
        const { client, privateBucket } = supabaseStorage();
        const { error } = await client.storage
          .from(privateBucket)
          .remove([photoPath]);
        if (error) throw error;
      }
      await pool.execute("UPDATE enquiries SET photo_url=NULL WHERE id=?", [
        path[2],
      ]);
      return json({ ok: true });
    }
    if (section === "enquiries" && path[2] && method === "PATCH") {
      const body = statusSchema.safeParse(await request.json());
      if (!body.success) return fail("Invalid enquiry status.");
      await pool.execute(
        "UPDATE enquiries SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
        [body.data.status, path[2]],
      );
      return json({ ok: true });
    }
    if (section === "materials" && method === "GET") {
      const [items] = await pool.query<any[]>(
        `SELECT m.*,p.price_per_kg,p.created_at price_updated_at FROM materials AS m ${latestPriceJoin} ORDER BY m.sort_order,m.name`,
      );
      return json({ items });
    }
    if (section === "materials" && !path[2] && method === "POST") {
      const data = materialSchema.safeParse(await request.json());
      if (!data.success) return fail("Please check material details.");
      const d = data.data;
      const [r] = await pool.execute<any>(
        "INSERT INTO materials(name,slug,description,category,image_url,active) VALUES(?,?,?,?,?,?)",
        [
          d.name,
          d.slug,
          d.description,
          d.category,
          d.image_url || null,
          d.active,
        ],
      );
      return json({ id: r.insertId }, 201);
    }
    if (section === "materials" && path[2] && method === "PUT") {
      const data = materialSchema.safeParse(await request.json());
      if (!data.success) return fail("Please check material details.");
      const d = data.data;
      await pool.execute(
        "UPDATE materials SET name=?,slug=?,description=?,category=?,image_url=?,active=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
        [
          d.name,
          d.slug,
          d.description,
          d.category,
          d.image_url || null,
          d.active,
          path[2],
        ],
      );
      return json({ ok: true });
    }
    if (section === "materials" && path[2] && method === "DELETE") {
      await pool.execute(
        "UPDATE materials SET active=0,updated_at=CURRENT_TIMESTAMP WHERE id=?",
        [path[2]],
      );
      return json({ ok: true });
    }
    if (section === "materials" && path[3] === "price" && method === "POST") {
      const data = priceSchema.safeParse(await request.json());
      if (!data.success) return fail("Enter a valid price per kg.");
      await pool.execute(
        "INSERT INTO prices(material_id,price_per_kg,created_by) VALUES(?,?,?)",
        [
          path[2],
          data.data.price_per_kg,
          process.env.ADMIN_EMAIL || "ranidilli1970@gmail.com",
        ],
      );
      return json({ ok: true }, 201);
    }
    if (section === "gallery" && method === "GET") {
      const [items] = await pool.query<any[]>(
        "SELECT * FROM gallery_images WHERE active=1 ORDER BY sort_order,created_at DESC",
      );
      return json({ items });
    }
    if (section === "gallery" && method === "POST") {
      const d = z
        .object({
          image_url: z.string().url(),
          caption: z.string().trim().max(250),
          source_type: z
            .enum(["illustrative", "owner_uploaded"])
            .default("owner_uploaded"),
        })
        .safeParse(await request.json());
      if (!d.success) return fail("Provide an image URL and valid caption.");
      if (!publicGalleryKey(d.data.image_url))
        return fail(
          "Gallery images must be uploaded to the configured public bucket.",
        );
      const [r] = await pool.execute<any>(
        "INSERT INTO gallery_images(image_url,caption,source_type) VALUES(?,?,?)",
        [d.data.image_url, d.data.caption, d.data.source_type],
      );
      return json({ id: r.insertId }, 201);
    }
    if (section === "gallery" && path[2] && method === "PATCH") {
      const d = z
        .object({
          caption: z.string().trim().max(250).optional(),
          sort_order: z.coerce.number().int().min(0).max(10000).optional(),
        })
        .safeParse(await request.json());
      if (!d.success) return fail("Invalid gallery update.");
      await pool.execute(
        "UPDATE gallery_images SET caption=COALESCE(?,caption),sort_order=COALESCE(?,sort_order),updated_at=CURRENT_TIMESTAMP WHERE id=?",
        [d.data.caption ?? null, d.data.sort_order ?? null, path[2]],
      );
      return json({ ok: true });
    }
    if (section === "gallery" && path[2] && method === "DELETE") {
      const [rows] = await pool.query<any[]>(
        "SELECT image_url FROM gallery_images WHERE id=? LIMIT 1",
        [path[2]],
      );
      if (!rows.length) return fail("Gallery image not found.", 404);
      const key = publicGalleryKey(rows[0].image_url);
      if (key) {
        const { client, publicBucket } = supabaseStorage();
        const { error } = await client.storage.from(publicBucket).remove([key]);
        if (error) throw error;
      }
      await pool.execute("UPDATE gallery_images SET active=0 WHERE id=?", [
        path[2],
      ]);
      return json({ ok: true });
    }
    if (section === "settings" && method === "GET") {
      const [rows] = await pool.query<any[]>(
        "SELECT setting_key,setting_value FROM business_settings",
      );
      return json({
        settings: Object.fromEntries(
          rows.map((r) => [r.setting_key, r.setting_value]),
        ),
      });
    }
    if (section === "settings" && method === "PUT") {
      const d = z.record(z.string().max(1000)).safeParse(await request.json());
      if (!d.success) return fail("Settings must be text values.");
      for (const key of ["facebook_url", "instagram_url", "map_url"]) {
        const value = d.data[key]?.trim();
        if (value) {
          try {
            if (new URL(value).protocol !== "https:")
              return fail(`${key} must use a secure HTTPS URL.`);
          } catch {
            return fail(`${key} must be a valid HTTPS URL.`);
          }
        }
      }
      if (Object.hasOwn(d.data, "pickup_minimum_kg")) {
        const minimum = Number(d.data.pickup_minimum_kg);
        if (!Number.isFinite(minimum) || minimum <= 0 || minimum > 1000000)
          return fail("Minimum pickup quantity must be greater than zero.");
      }
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        for (const [k, v] of Object.entries(d.data))
          await conn.execute(
            "INSERT INTO business_settings(setting_key,setting_value) VALUES(?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)",
            [k, v],
          );
        await conn.commit();
      } catch (e) {
        await conn.rollback();
        throw e;
      } finally {
        conn.release();
      }
      return json({ ok: true });
    }
    if (section === "uploads" && method === "POST") {
      const declaredSize = Number(request.headers.get("content-length") || 0);
      if (declaredSize > imageLimit() + 65536)
        return fail("Image must be 5 MB or smaller.", 413);
      const form = await request.formData();
      const checked = await acceptImage(form.get("file"));
      if (!checked.ok) return fail(checked.error);
      const { client, publicBucket } = supabaseStorage();
      const key = `gallery/${crypto.randomUUID()}.${checked.image.extension}`;
      const { error } = await client.storage
        .from(publicBucket)
        .upload(key, checked.bytes, {
          contentType: checked.image.contentType,
          cacheControl: "31536000",
          upsert: false,
        });
      if (error) throw error;
      const { data } = client.storage.from(publicBucket).getPublicUrl(key);
      const url = data.publicUrl;
      return json({ key, url }, 201);
    }
  }
  return fail("Not found.", 404);
}
export default async (request: Request, context: Context) => {
  try {
    return await route(request, context);
  } catch (error: any) {
    console.error("API error", error?.message || error);
    return json(
      {
        error: error?.statusCode
          ? error.message
          : "Service temporarily unavailable. Please try again or contact us by phone/WhatsApp.",
      },
      error?.statusCode || 500,
    );
  }
};
export const config: Config = { path: "/api/*" };
