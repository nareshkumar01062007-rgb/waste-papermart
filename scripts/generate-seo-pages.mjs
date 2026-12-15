import "dotenv/config";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "dist");
const siteUrl = "https://rh-waste-paper-mart.netlify.app";
const routes = JSON.parse(await readFile(resolve(root, "src/seo-pages.json"), "utf8"));
const fallback = JSON.parse(await readFile(resolve(root, "src/seo-settings-fallback.json"), "utf8"));
let business = { ...fallback };
let materials = [];
let loadedBusinessSettings = false;

if (process.env.DATABASE_URL) {
  let connection;
  try {
    const databaseUrl = new URL(process.env.DATABASE_URL);
    connection = await mysql.createConnection({
      host: databaseUrl.hostname,
      port: Number(databaseUrl.port || 4000),
      user: decodeURIComponent(databaseUrl.username),
      password: decodeURIComponent(databaseUrl.password),
      database: databaseUrl.pathname.replace(/^\//, ""),
      connectTimeout: 3500,
      ssl: { rejectUnauthorized: true, minVersion: "TLSv1.2" },
    });
    const [settings] = await connection.query(
      "SELECT setting_key,setting_value FROM business_settings WHERE setting_key IN ('business_name','established','address','phone','whatsapp','email','working_hours','service_area','pickup_minimum_kg','facebook_url','instagram_url','map_url')",
    );
    business = { ...business, ...Object.fromEntries(settings.map(({ setting_key, setting_value }) => [setting_key, setting_value])) };
    const [rows] = await connection.query(
      "SELECT name,description FROM materials WHERE active=1 ORDER BY sort_order,name",
    );
    materials = rows.map(({ name, description }) => [name, description]);
    loadedBusinessSettings = true;
    console.log("SEO pages are using the current public business settings and materials from TiDB.");
  } catch (error) {
    console.warn(`SEO build could not read TiDB (${error.code || "connection error"}); omitting editable business details from static metadata.`);
  } finally {
    await connection?.end().catch(() => {});
  }
}
const netlifyBuild = process.env.NETLIFY === "true" || Boolean(process.env.CONTEXT && process.env.CONTEXT !== "dev");
if (netlifyBuild && (!loadedBusinessSettings || !business.address)) {
  throw new Error("Netlify SEO build requires current TiDB business settings including the business address; no editable seed details will be published.");
}

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character]));
const jsonLd = (description) => {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.business_name,
    url: siteUrl,
    description,
  };
  const digits = String(business.phone || "").replace(/\D/g, "");
  if (digits) data.telephone = `+${digits.startsWith("91") ? digits : `91${digits}`}`;
  if (business.email) data.email = business.email;
  if (business.address) {
    const city = business.address.match(/\bChennai\b/i)?.[0];
    const postalCode = business.address.match(/\b\d{6}\b/)?.[0];
    data.address = {
      "@type": "PostalAddress",
      streetAddress: business.address,
      ...(city ? { addressLocality: city, addressRegion: "Tamil Nadu", addressCountry: "IN" } : {}),
      ...(postalCode ? { postalCode } : {}),
    };
  }
  if (business.service_area) data.areaServed = { "@type": "AdministrativeArea", name: business.service_area };
  const hours = String(business.working_hours || "");
  const specs = [];
  const addHours = (days, text) => {
    const found = text.match(/(\d{1,2}(?::\d{2})?\s*(?:AM|PM))\s*(?:–|—|-|to)\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i);
    if (!found) return;
    const to24 = (time) => {
      const match = time.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
      if (!match) return undefined;
      let hour = Number(match[1]) % 12;
      if (match[3].toUpperCase() === "PM") hour += 12;
      return `${String(hour).padStart(2, "0")}:${match[2] || "00"}`;
    };
    const opens = to24(found[1]);
    const closes = to24(found[2]);
    if (opens && closes) specs.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days, opens, closes });
  };
  const week = hours.match(/Monday\s+to\s+Saturday\s*:\s*([^,]+)/i);
  const sunday = hours.match(/Sunday\s*:\s*([^,]+)/i);
  if (week) addHours(["https://schema.org/Monday", "https://schema.org/Tuesday", "https://schema.org/Wednesday", "https://schema.org/Thursday", "https://schema.org/Friday", "https://schema.org/Saturday"], week[1]);
  if (sunday) addHours(["https://schema.org/Sunday"], sunday[1]);
  if (specs.length) data.openingHoursSpecification = specs;
  const social = [business.facebook_url, business.instagram_url].filter((url) => typeof url === "string" && url.startsWith("https://"));
  if (social.length) data.sameAs = social;
  return JSON.stringify(data).replace(/</g, "\\u003c");
};
const currentLocation = () => {
  const serviceArea = String(business.service_area || "").match(/(?:throughout|within|in)\s+(.+?)(?:[,.]|$)/i)?.[1]?.trim();
  if (serviceArea) return serviceArea;
  return String(business.address || "").match(/,\s*([^,]+?)\s*(?:[–—-]\s*\d{6})?\.?$/)?.[1]?.trim() || "Chennai";
};
const resolvePage = (path, page) => {
  const interpolate = (value) => value
    .replaceAll("{{business_name}}", business.business_name || fallback.business_name)
    .replaceAll("{{location}}", currentLocation());
  const resolved = Object.fromEntries(Object.entries(page).map(([key, value]) => [key, interpolate(value)]));
  if (path === "/materials" && materials.some(([name]) => /cardboard/i.test(name))) {
    resolved.title = `Cardboard & Waste Paper Buyers in ${currentLocation()} | ${business.business_name || fallback.business_name}`;
    resolved.description = `${business.business_name || fallback.business_name} lists cardboard and waste paper materials in ${currentLocation()}. Confirm acceptance and current buying rates directly.`;
  }
  return resolved;
};

let baseHtml = await readFile(resolve(output, "index.html"), "utf8");
function upsertMeta(html, attribute, key, value) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${escapedKey}["'][^>]*>`, "i");
  const tag = `<meta ${attribute}="${esc(key)}" content="${esc(value)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
}
function upsertProperty(html, key, value) {
  const pattern = new RegExp(`<meta\\s+property=["']${key}["'][^>]*>`, "i");
  const tag = `<meta property="${esc(key)}" content="${esc(value)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
}
function routeShell(path, page) {
  let html = baseHtml.replace(/<title>[^<]*<\/title>/i, `<title>${esc(page.title)}</title>`);
  html = upsertMeta(html, "name", "description", page.description);
  html = upsertMeta(html, "name", "robots", "index,follow,max-image-preview:large");
  html = upsertProperty(html, "og:site_name", business.business_name);
  html = upsertProperty(html, "og:type", "website");
  html = upsertProperty(html, "og:title", page.title);
  html = upsertProperty(html, "og:description", page.description);
  html = upsertProperty(html, "og:locale", "en_IN");
  html = upsertProperty(html, "og:url", `${siteUrl}${path === "/" ? "/" : path}`);
  html = upsertMeta(html, "name", "twitter:card", "summary");
  html = upsertMeta(html, "name", "twitter:title", page.title);
  html = upsertMeta(html, "name", "twitter:description", page.description);
  const canonical = `<link rel="canonical" href="${siteUrl}${path === "/" ? "/" : path}" />`;
  const canonicalPattern = /<link\s+rel=["']canonical["'][^>]*>/i;
  html = canonicalPattern.test(html) ? html.replace(canonicalPattern, canonical) : html.replace("</head>", `    ${canonical}\n  </head>`);
  html = html.replace("</head>", `    <script id="local-business-structured-data" type="application/ld+json">${jsonLd(page.description)}</script>\n  </head>`);
  const links = Object.entries(routes).map(([route, data]) => `<li><a href="${route === "/" ? "/" : route}">${esc(data.heading)}</a></li>`).join("");
  let pageDetails = `<p>${esc(page.summary)}</p>`;
  if (path === "/") pageDetails += `<p>${esc(business.service_area || "")}</p>`;
  if (path === "/about") pageDetails += `<p>${esc(business.address || "")}${business.established ? ` Established ${esc(business.established)}.` : ""}</p>`;
  if (path === "/materials") pageDetails += `<ul>${materials.map(([name, description]) => `<li><strong>${esc(name)}</strong>${description ? ` — ${esc(description)}` : ""}</li>`).join("")}</ul>`;
  if (path === "/services" || path === "/pickup") pageDetails += `<p>${esc(business.service_area || "")}${business.pickup_minimum_kg ? ` Minimum pickup quantity: ${esc(business.pickup_minimum_kg)} kg.` : ""}</p>`;
  if (path === "/contact") pageDetails += `<p>${esc(business.phone || "")}${business.email ? ` · ${esc(business.email)}` : ""}${business.address ? ` · ${esc(business.address)}` : ""}${business.working_hours ? ` · ${esc(business.working_hours)}` : ""}</p>`;
  const fallbackContent = `<noscript><main><h1>${esc(page.heading)}</h1>${pageDetails}<nav aria-label="Website pages"><ul>${links}</ul></nav></main></noscript>`;
  return html.replace("</body>", `  ${fallbackContent}\n  </body>`);
}

const generatedTitles = new Set();
for (const [path, sourcePage] of Object.entries(routes)) {
  const page = resolvePage(path, sourcePage);
  const directory = path === "/" ? output : resolve(output, path.slice(1));
  await mkdir(directory, { recursive: true });
  const html = routeShell(path, page);
  const canonicalUrl = `${siteUrl}${path === "/" ? "/" : path}`;
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1];
  const description = html.match(/<meta\s+name="description"\s+content="(.*?)"\s*\/>/i)?.[1];
  const canonical = html.match(/<link\s+rel="canonical"\s+href="(.*?)"\s*\/>/i)?.[1];
  const structuredDataText = html.match(/<script id="local-business-structured-data" type="application\/ld\+json">(.*?)<\/script>/i)?.[1];
  let structuredData;
  try { structuredData = JSON.parse(structuredDataText || ""); } catch { throw new Error(`Invalid LocalBusiness JSON-LD on ${path}.`); }
  if (!title || !description || !canonical || canonical !== canonicalUrl || structuredData["@type"] !== "LocalBusiness") {
    throw new Error(`Incomplete SEO metadata on ${path}.`);
  }
  if (generatedTitles.has(title)) throw new Error(`Duplicate SEO title on ${path}.`);
  generatedTitles.add(title);
  const expectedHeadTags = [
    [`property="og:title" content="${esc(page.title)}"`, `og:title on ${path}`],
    [`property="og:description" content="${esc(page.description)}"`, `og:description on ${path}`],
    [`property="og:url" content="${canonicalUrl}"`, `og:url on ${path}`],
    [`name="twitter:card" content="summary"`, `twitter:card on ${path}`],
    [`name="twitter:title" content="${esc(page.title)}"`, `twitter:title on ${path}`],
    [`name="twitter:description" content="${esc(page.description)}"`, `twitter:description on ${path}`],
    [`name="robots" content="index,follow,max-image-preview:large"`, `robots directive on ${path}`],
  ];
  for (const [tag, label] of expectedHeadTags) {
    if (!html.includes(tag)) throw new Error(`Missing or incorrect ${label}.`);
  }
  for (const tag of ["twitter:card", "twitter:title", "twitter:description"]) {
    if (!html.includes(`name="${tag}"`)) throw new Error(`Missing ${tag} metadata on ${path}.`);
  }
  if (!html.includes("<noscript><main><h1>")) throw new Error(`Missing static crawlable page content on ${path}.`);
  await writeFile(resolve(directory, "index.html"), html, "utf8");
}

const adminDirectory = resolve(output, "admin");
await mkdir(adminDirectory, { recursive: true });
let adminHtml = baseHtml.replace(/<title>[^<]*<\/title>/i, "<title>Owner administration | R.H Waste Paper Mart</title>");
adminHtml = upsertMeta(adminHtml, "name", "robots", "noindex,nofollow,noarchive");
adminHtml = upsertMeta(adminHtml, "name", "description", "");
adminHtml = upsertProperty(adminHtml, "og:title", "Owner administration | R.H Waste Paper Mart");
adminHtml = upsertProperty(adminHtml, "og:description", "");
await writeFile(resolve(adminDirectory, "index.html"), adminHtml, "utf8");
await writeFile(resolve(output, "_headers"), [
  "/admin", "  X-Robots-Tag: noindex, nofollow, noarchive", "/admin/*", "  X-Robots-Tag: noindex, nofollow, noarchive",
  "/api/*", "  X-Robots-Tag: noindex, nofollow, noarchive",
  "/assets/*", "  Cache-Control: public, max-age=31536000, immutable", "",
].join("\n"), "utf8");

const sitemap = await readFile(resolve(output, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const expectedUrls = Object.keys(routes).map((path) => `${siteUrl}${path === "/" ? "/" : path}`);
if (JSON.stringify(sitemapUrls) !== JSON.stringify(expectedUrls)) throw new Error("Sitemap routes do not match the public indexable routes.");
const robots = await readFile(resolve(output, "robots.txt"), "utf8");
if (!robots.includes(`${siteUrl}/sitemap.xml`)) throw new Error("robots.txt is missing the production sitemap URL.");
const adminRobots = await readFile(resolve(adminDirectory, "index.html"), "utf8");
if (!adminRobots.includes('name="robots" content="noindex,nofollow,noarchive"')) throw new Error("Admin route is not marked noindex.");
const headers = await readFile(resolve(output, "_headers"), "utf8");
if (!headers.includes("/admin/*\n  X-Robots-Tag: noindex, nofollow, noarchive")) throw new Error("Admin noindex response header is missing.");
const sourceVerification = await readFile(resolve(root, "public/google4ecc18878e7ab233.html"));
const builtVerification = await readFile(resolve(output, "google4ecc18878e7ab233.html"));
if (!sourceVerification.equals(builtVerification)) throw new Error("Google verification file changed or is missing.");

const secretEnvNames = ["DATABASE_URL", "SESSION_SECRET", "ADMIN_INITIAL_PASSWORD", "SUPABASE_SECRET_KEY", "RESEND_API_KEY", "R2_SECRET_ACCESS_KEY", "R2_ACCESS_KEY_ID"];
const secretValues = secretEnvNames.map((name) => process.env[name]).filter((value) => value && value.length >= 8);
async function assertNoSecretLeak(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await assertNoSecretLeak(path);
    else {
      const content = await readFile(path);
      if (secretValues.some((secret) => content.includes(Buffer.from(secret)))) {
        throw new Error("A configured secret value was found in the production build output.");
      }
    }
  }
}
await assertNoSecretLeak(output);
console.log(`Generated SEO HTML for ${Object.keys(routes).length} public routes and a noindex admin shell.`);
