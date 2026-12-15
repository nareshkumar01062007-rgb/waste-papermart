import { useEffect } from "react";
import { useBusiness } from "../BusinessContext";
import pages from "../seo-pages.json";
import fallbackSettings from "../seo-settings-fallback.json";

const SITE_URL = "https://rh-waste-paper-mart.netlify.app";
type SEOPage = { title: string; description: string; heading: string; summary: string };
const routePages = pages as Record<string, SEOPage>;
type Business = {
  business_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  service_area?: string;
  working_hours?: string;
  facebook_url?: string;
  instagram_url?: string;
  materials?: Array<{ name: string }>;
};

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

function telephone(value?: string) {
  const digits = (value || "").replace(/\D/g, "");
  if (!digits) return undefined;
  return `+${digits.startsWith("91") ? digits : `91${digits}`}`;
}

function openingHours(value?: string) {
  if (!value) return undefined;
  const specs: Array<{ "@type": string; dayOfWeek: string[]; opens: string; closes: string }> = [];
  const dayCodes: Record<string, string> = {
    Monday: "https://schema.org/Monday", Tuesday: "https://schema.org/Tuesday",
    Wednesday: "https://schema.org/Wednesday", Thursday: "https://schema.org/Thursday",
    Friday: "https://schema.org/Friday", Saturday: "https://schema.org/Saturday",
    Sunday: "https://schema.org/Sunday",
  };
  const to24Hour = (time: string) => {
    const match = time.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (!match) return undefined;
    let hour = Number(match[1]) % 12;
    if (match[3].toUpperCase() === "PM") hour += 12;
    return `${String(hour).padStart(2, "0")}:${match[2] || "00"}`;
  };
  const add = (days: string[], hours: string) => {
    const times = hours.match(/(\d{1,2}(?::\d{2})?\s*(?:AM|PM))\s*(?:–|—|-|to)\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i);
    if (!times) return;
    const opens = to24Hour(times[1]);
    const closes = to24Hour(times[2]);
    if (opens && closes) specs.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days.map((day) => dayCodes[day]), opens, closes });
  };
  const weekdays = value.match(/Monday\s+to\s+Saturday\s*:\s*([^,]+)/i);
  if (weekdays) add(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], weekdays[1]);
  const sunday = value.match(/Sunday\s*:\s*([^,]+)/i);
  if (sunday) add(["Sunday"], sunday[1]);
  return specs.length ? specs : undefined;
}

export function localBusinessData(business: Business, description: string) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.business_name || fallbackSettings.business_name,
    url: SITE_URL,
    description,
  };
  const phone = telephone(business.phone);
  if (phone) data.telephone = phone;
  const email = business.email;
  if (email) data.email = email;
  const address = business.address;
  if (address) {
    const city = address.match(/\bChennai\b/i)?.[0];
    const postalCode = address.match(/\b\d{6}\b/)?.[0];
    data.address = {
      "@type": "PostalAddress",
      streetAddress: address,
      ...(city ? { addressLocality: city, addressRegion: "Tamil Nadu" } : {}),
      ...(postalCode ? { postalCode } : {}),
      ...(city ? { addressCountry: "IN" } : {}),
    };
  }
  const area = business.service_area;
  if (area) data.areaServed = { "@type": "AdministrativeArea", name: area };
  const hours = openingHours(business.working_hours);
  if (hours) data.openingHoursSpecification = hours;
  const social = [business.facebook_url, business.instagram_url].filter((url) => url?.startsWith("https://"));
  if (social.length) data.sameAs = social;
  return data;
}

function currentLocation(business: Business) {
  const serviceArea = business.service_area?.match(/(?:throughout|within|in)\s+(.+?)(?:[,.]|$)/i)?.[1]?.trim();
  if (serviceArea) return serviceArea;
  const address = business.address?.match(/,\s*([^,]+?)\s*(?:[–—-]\s*\d{6})?\.?$/)?.[1]?.trim();
  return address || "Chennai";
}

function applyBusinessSettings(value: string, business: Business) {
  return value
    .replaceAll("{{business_name}}", business.business_name || fallbackSettings.business_name)
    .replaceAll("{{location}}", currentLocation(business));
}

function pageMetadata(path: string, business: Business) {
  const page = routePages[path];
  if (!page) return undefined;
  if (path === "/materials" && business.materials?.some((material) => /cardboard/i.test(material.name))) {
    return {
      ...page,
      title: `Cardboard & Waste Paper Buyers in ${currentLocation(business)} | ${business.business_name || fallbackSettings.business_name}`,
      description: `${business.business_name || fallbackSettings.business_name} lists cardboard and waste paper materials in ${currentLocation(business)}. Confirm acceptance and current buying rates directly.`,
    };
  }
  return {
    ...page,
    title: applyBusinessSettings(page.title, business),
    description: applyBusinessSettings(page.description, business),
  };
}

export default function SEO({ path }: { path: string }) {
  const business = useBusiness();
  useEffect(() => {
    const isAdmin = path === "/admin" || path.startsWith("/admin/");
    const page = pageMetadata(path, business);
    const indexable = Boolean(page) && !isAdmin;
    const title = page?.title || (isAdmin ? "Owner administration | R.H Waste Paper Mart" : "Page not found | R.H Waste Paper Mart");
    const description = page?.description || "";
    const canonical = indexable ? `${SITE_URL}${path === "/" ? "/" : path}` : "";
    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", indexable ? "index,follow,max-image-preview:large" : "noindex,nofollow,noarchive");
    setMeta("property", "og:site_name", "R.H WASTE PAPER MART");
    setMeta("property", "og:type", "website");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:locale", "en_IN");
    setMeta("property", "og:url", canonical || `${SITE_URL}/admin`);
    setMeta("name", "twitter:card", "summary");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    let canonicalElement = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (indexable) {
      if (!canonicalElement) {
        canonicalElement = document.createElement("link");
        canonicalElement.rel = "canonical";
        document.head.append(canonicalElement);
      }
      canonicalElement.href = canonical;
      let structuredData = document.getElementById("local-business-structured-data") as HTMLScriptElement | null;
      if (!structuredData) {
        structuredData = document.createElement("script");
        structuredData.id = "local-business-structured-data";
        structuredData.type = "application/ld+json";
        document.head.append(structuredData);
      }
      structuredData.textContent = JSON.stringify(localBusinessData(business, description)).replace(/</g, "\\u003c");
    } else {
      canonicalElement?.remove();
      document.getElementById("local-business-structured-data")?.remove();
    }
  }, [business, path]);
  return null;
}
