import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PRIVATE_BUCKET_DEFAULT = "rh-waste-paper-mart-private";
let client: SupabaseClient | undefined;

export type ValidImage = {
  contentType: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
};

export function supabaseStorage() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const publicBucket = process.env.SUPABASE_BUCKET;
  const privateBucket =
    process.env.SUPABASE_PRIVATE_BUCKET || PRIVATE_BUCKET_DEFAULT;
  if (!url || !secretKey || !publicBucket)
    throw new Error("Supabase Storage is not configured");
  const parsedUrl = new URL(url);
  if (
    parsedUrl.protocol !== "https:" ||
    parsedUrl.pathname !== "/" ||
    parsedUrl.search ||
    parsedUrl.hash
  )
    throw new Error(
      "SUPABASE_URL must be the project base URL, for example https://<project-ref>.supabase.co, with no extra path.",
    );
  client ??= createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { client, publicBucket, privateBucket };
}

export function inspectImage(bytes: Uint8Array): ValidImage | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  )
    return { contentType: "image/jpeg", extension: "jpg" };
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  )
    return { contentType: "image/png", extension: "png" };
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP"
  )
    return { contentType: "image/webp", extension: "webp" };
  return null;
}

export function imageLimit() {
  const configured = Number(process.env.UPLOAD_MAX_BYTES || MAX_IMAGE_BYTES);
  return Number.isFinite(configured) && configured > 0
    ? Math.min(configured, MAX_IMAGE_BYTES)
    : MAX_IMAGE_BYTES;
}

export const ENQUIRY_PHOTO_KEY =
  /^enquiries\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp)$/i;

export async function signedEnquiryPhoto(path: string) {
  if (!ENQUIRY_PHOTO_KEY.test(path)) return path;
  const { client, privateBucket } = supabaseStorage();
  const { data, error } = await client.storage
    .from(privateBucket)
    .createSignedUrl(path, 300);
  if (error) throw error;
  return data.signedUrl;
}

export async function signEnquiryPhotos<
  T extends { photo_url?: string | null },
>(rows: T[]): Promise<T[]> {
  return Promise.all(
    rows.map(async (row) =>
      row.photo_url && ENQUIRY_PHOTO_KEY.test(row.photo_url)
        ? { ...row, photo_url: await signedEnquiryPhoto(row.photo_url) }
        : row,
    ),
  );
}

export function publicGalleryKey(imageUrl: string) {
  try {
    const { publicBucket } = supabaseStorage();
    const base = new URL(process.env.SUPABASE_URL!);
    const image = new URL(imageUrl);
    const prefix = `/storage/v1/object/public/${publicBucket}/`;
    const decodedPath = decodeURIComponent(image.pathname);
    const key = decodedPath.startsWith(prefix)
      ? decodedPath.slice(prefix.length)
      : "";
    return image.origin === base.origin &&
      /^gallery\/[0-9a-f-]+\.(?:jpg|png|webp)$/i.test(key)
      ? key
      : null;
  } catch {
    return null;
  }
}
