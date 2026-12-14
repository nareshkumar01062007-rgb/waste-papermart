import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { request, type Material } from "./api";

export type PublicPhoto = {
  id: number;
  image_url: string;
  caption: string;
  source_type: string;
};
type PublicData = {
  settings: Record<string, string>;
  materials: Material[];
  gallery: PublicPhoto[];
};
type BusinessContextValue = {
  business_name?: string;
  established?: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  working_hours?: string;
  service_area?: string;
  pickup_minimum_kg?: string;
  pickup_policy?: string;
  weighing?: string;
  payment_methods?: string;
  homepage_headline?: string;
  homepage_intro?: string;
  about_description?: string;
  service_households?: string;
  service_businesses?: string;
  service_pickup?: string;
  service_weighing?: string;
  announcement?: string;
  facebook_url?: string;
  instagram_url?: string;
  map_url?: string;
  materials: Material[];
  gallery: PublicPhoto[];
  loading: boolean;
  error: string;
  lastUpdated: number | null;
  refresh: (force?: boolean) => Promise<boolean>;
};

const emptyData: PublicData = { settings: {}, materials: [], gallery: [] };
const Context = createContext<BusinessContextValue>({
  ...emptyData.settings,
  materials: [],
  gallery: [],
  loading: true,
  error: "",
  lastUpdated: null,
  refresh: async () => false,
});
const REVALIDATE_MS = 60_000;
const MIN_REVALIDATE_GAP_MS = 5_000;

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const lastAttempt = useRef(0);
  const hasLoaded = useRef(false);
  const refresh = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastAttempt.current < MIN_REVALIDATE_GAP_MS) return true;
    lastAttempt.current = now;
    setLoading((current) => current && !hasLoaded.current);
    try {
      const result = await request<PublicData>("public");
      const next = {
        settings: result.settings || {},
        materials: Array.isArray(result.materials) ? result.materials : [],
        gallery: Array.isArray(result.gallery) ? result.gallery : [],
      };
      setData(next);
      setError("");
      setLastUpdated(Date.now());
      hasLoaded.current = true;
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Business information could not be loaded.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh(true);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, REVALIDATE_MS);
    const onFocus = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onFocus);
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onFocus);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  return (
    <Context.Provider
      value={{
        ...(data.settings as Partial<BusinessContextValue>),
        materials: data.materials,
        gallery: data.gallery,
        loading,
        error,
        lastUpdated,
        refresh,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export const useBusiness = () => useContext(Context);

export function phoneHref(phone: string | undefined) {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "";
  return `tel:+${digits.startsWith("91") ? digits : `91${digits}`}`;
}

export function whatsappHref(phone: string | undefined, message?: string) {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "";
  const number = digits.startsWith("91") ? digits : `91${digits}`;
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
