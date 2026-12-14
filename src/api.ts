export type Material = {
  id: number;
  name: string;
  slug: string;
  description: string;
  category: string;
  image_url: string | null;
  price_per_kg: string | null;
  price_updated_at: string | null;
};
export type Enquiry = {
  id: number;
  customer_name: string;
  phone: string;
  address: string;
  area: string;
  pincode: string;
  approx_quantity_kg: number;
  preferred_pickup_date: string | null;
  message: string | null;
  status: string;
  created_at: string;
  materials: string;
  photo_url: string | null;
};
const API = "/api";
const inFlightGets = new Map<string, Promise<unknown>>();
export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  if (method === "GET") {
    const pending = inFlightGets.get(path);
    if (pending) return pending as Promise<T>;
    const requestPromise = performRequest<T>(path, options).finally(() => {
      if (inFlightGets.get(path) === requestPromise) inFlightGets.delete(path);
    });
    inFlightGets.set(path, requestPromise);
    return requestPromise;
  }
  return performRequest<T>(path, options);
}

async function performRequest<T>(
  path: string,
  options: RequestInit,
): Promise<T> {
  const res = await fetch(`${API}/${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
  });
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json"))
    throw new Error(
      "The API returned a non-JSON response. Check that Netlify Functions are running.",
    );
  const data = await res
    .json()
    .catch(() => ({ error: "The server returned an unreadable response." }));
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("The API returned an invalid response.");
  if (!res.ok || (data && typeof data === "object" && "error" in data))
    throw new Error(data.error || "Request failed. Please try again.");
  return data as T;
}
