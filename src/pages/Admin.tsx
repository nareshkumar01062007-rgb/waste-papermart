import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { request, type Enquiry, type Material } from "../api";
import { useBusiness } from "../BusinessContext";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Images,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Tags,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type Login = { email: string };
type AdminMaterial = Material & { active: boolean };
type GalleryItem = {
  id: number;
  image_url: string;
  caption: string;
  source_type: string;
};
const adminNav = [
  ["Overview", "/admin", LayoutDashboard],
  ["Enquiries", "/admin/enquiries", Inbox],
  ["Materials & rates", "/admin/materials", Tags],
  ["Gallery", "/admin/gallery", Images],
  ["Business settings", "/admin/settings", Settings],
] as const;

function AdminBrand() {
  const business = useBusiness();
  return (
    <Link to="/" className="brand" aria-label="Return to public website">
      <span className="brand-mark" aria-hidden="true">
        R.H
      </span>
      <span className="brand-wordmark">
        {business.business_name || "Owner admin"}<small>OWNER ADMIN</small>
      </span>
    </Link>
  );
}

function LoginPage({ onLogin }: { onLogin: (owner: Login) => void }) {
  const business = useBusiness();
  const [email, setEmail] = useState("ranidilli1970@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const owner = await request<Login>("auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onLogin(owner);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Sign-in failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <AdminBrand />
          <Link className="admin-back" to="/">
            <ArrowLeft size={15} aria-hidden="true" /> Back to website
          </Link>
        </div>
      </header>
      <main className="login-layout">
        <section className="login-story">
          <div>
            <div className="eyebrow">Owner access · Secure sign in</div>
            <h1>Business details, in one place.</h1>
            <p>
              Manage pickup enquiries, material rates, gallery images and the
              information shown on the website.
            </p>
          </div>
          <div className="login-proof mono">
            {[business.business_name, business.service_area, business.established && `Established ${business.established}`].filter(Boolean).join(" · ")}
          </div>
        </section>
        <section className="login-form-side">
          <form className="login-form" onSubmit={submit}>
            <div className="eyebrow">Owner dashboard</div>
            <h2>Sign in</h2>
            <p>Use the owner account configured for this website.</p>
            <div className="field" style={{ marginTop: 27 }}>
              <label htmlFor="admin-email">Email address</label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div className="field" style={{ marginTop: 17 }}>
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {error && (
              <p className="notice notice--error" role="alert">
                {error}
              </p>
            )}
            <button
              className="btn btn--primary btn--wide"
              disabled={busy}
              style={{ marginTop: 24 }}
            >
              {busy ? (
                <>
                  <LoaderCircle size={16} className="spin" aria-hidden="true" />{" "}
                  Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={16} aria-hidden="true" />
                </>
              )}
            </button>
            <p className="muted" style={{ marginTop: 17, fontSize: ".78rem" }}>
              Your session is protected by the server. This browser does not
              store your password.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "new"
      ? "status-pill--new"
      : status === "completed"
        ? "status-pill--completed"
        : status === "cancelled"
          ? "status-pill--cancelled"
          : "";
  return <span className={`status-pill ${tone}`}>{status}</span>;
}

function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      setData(await request<any>("admin/dashboard"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load overview.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <div>
      <h1>Overview</h1>
      <p className="admin-subtitle">
        A current view of customer activity and recent requests.
      </p>
      {error && (
        <div className="notice notice--error" role="alert">
          {error}{" "}
          <button className="text-link" onClick={() => void load()}>
            Try again
          </button>
        </div>
      )}
      {loading ? (
        <div className="loading-state" role="status">
          Loading dashboard…
        </div>
      ) : (
        data && (
          <>
            <div className="stat-grid">
              {[
                ["All enquiries", data.counts?.total || 0],
                ["New", data.counts?.new_count || 0],
                ["In progress", data.counts?.pending_count || 0],
                ["Completed", data.counts?.completed_count || 0],
              ].map(([label, value]: any) => (
                <div className="stat-card" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <div className="admin-section-title">
              <h2>Recent enquiries</h2>
              <Link className="text-link" to="/admin/enquiries">
                View all <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            {data.recent?.length ? (
              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Customer</th>
                      <th scope="col">Materials</th>
                      <th scope="col">Quantity</th>
                      <th scope="col">Status</th>
                      <th scope="col">Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((enquiry: Enquiry) => (
                      <tr key={enquiry.id}>
                        <td>
                          <strong>{enquiry.customer_name}</strong>
                          <br />
                          <span className="muted">{enquiry.phone}</span>
                        </td>
                        <td>{enquiry.materials || "—"}</td>
                        <td>{enquiry.approx_quantity_kg} kg</td>
                        <td>
                          <StatusPill status={enquiry.status} />
                        </td>
                        <td>
                          {new Date(enquiry.created_at).toLocaleDateString(
                            "en-IN",
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                No enquiries have been received yet.
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}

function Enquiries() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (status) params.set("status", status);
      const result = await request<{ items: Enquiry[] }>(
        `admin/enquiries?${params}`,
      );
      setItems(result.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load enquiries.",
      );
    } finally {
      setLoading(false);
    }
  }, [query, status]);
  useEffect(() => {
    void load();
  }, [status]);
  async function update(id: number, nextStatus: string) {
    setError("");
    try {
      await request(`admin/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update enquiry status.",
      );
    }
  }
  async function removePhoto(id: number, customerName: string) {
    if (!confirm(`Permanently delete the pickup photo for ${customerName}?`))
      return;
    try {
      await request(`admin/enquiries/${id}/photo`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete photo.");
    }
  }
  return (
    <div>
      <h1>Pickup enquiries</h1>
      <p className="admin-subtitle">
        Review customer requests and keep their status current.
      </p>
      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 17 }}
      >
        <label className="field" style={{ flex: "1 1 220px" }}>
          <span className="sr-only">Search customer, phone or area</span>
          <input
            aria-label="Search customer, phone or area"
            placeholder="Search customer, phone or area"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && void load()}
          />
        </label>
        <label className="field">
          <span className="sr-only">Filter enquiry status</span>
          <select
            aria-label="Filter enquiry status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            {[
              "new",
              "pending",
              "contacted",
              "scheduled",
              "completed",
              "cancelled",
            ].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <button
          className="btn btn--outline"
          onClick={() => void load()}
          disabled={loading}
        >
          <RefreshCw size={15} aria-hidden="true" /> Search
        </button>
      </div>
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <div className="loading-state" role="status">
          Loading enquiries…
        </div>
      ) : items.length ? (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Customer</th>
                <th scope="col">Pickup address</th>
                <th scope="col">Materials</th>
                <th scope="col">Quantity</th>
                <th scope="col">Date</th>
                <th scope="col">Photo / message</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((enquiry) => (
                <tr key={enquiry.id}>
                  <td>
                    <strong>{enquiry.customer_name}</strong>
                    <br />
                    <a className="text-link" href={`tel:${enquiry.phone}`}>
                      {enquiry.phone}
                    </a>
                  </td>
                  <td>
                    {enquiry.address}
                    <br />
                    <span className="muted">
                      {enquiry.area} {enquiry.pincode}
                    </span>
                  </td>
                  <td>{enquiry.materials || "—"}</td>
                  <td>{enquiry.approx_quantity_kg} kg</td>
                  <td>{enquiry.preferred_pickup_date || "—"}</td>
                  <td>
                    {enquiry.photo_url && (
                      <div className="admin-actions">
                        <a
                          className="text-link"
                          href={enquiry.photo_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View photo <ArrowUpRightIcon />
                        </a>
                        <button
                          className="btn btn--danger btn--small"
                          onClick={() =>
                            void removePhoto(enquiry.id, enquiry.customer_name)
                          }
                        >
                          Delete photo
                        </button>
                      </div>
                    )}
                    {enquiry.message && (
                      <small className="muted">{enquiry.message}</small>
                    )}
                  </td>
                  <td>
                    <label>
                      <span className="sr-only">
                        Status for {enquiry.customer_name}
                      </span>
                      <select
                        className="control"
                        value={enquiry.status}
                        onChange={(event) =>
                          void update(enquiry.id, event.target.value)
                        }
                      >
                        {[
                          "new",
                          "pending",
                          "contacted",
                          "scheduled",
                          "completed",
                          "cancelled",
                        ].map((value) => (
                          <option key={value}>{value}</option>
                        ))}
                      </select>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">No enquiries match these filters.</div>
      )}
    </div>
  );
}

function ArrowUpRightIcon() {
  return <ArrowRight size={14} aria-hidden="true" />;
}

function MaterialsAdmin() {
  const blank = { name: "", slug: "", category: "Paper", description: "" };
  const [items, setItems] = useState<AdminMaterial[]>([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [priceId, setPriceId] = useState<number | null>(null);
  const [priceValue, setPriceValue] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    setLoading(true);
    request<{ items: AdminMaterial[] }>("admin/materials")
      .then((result) => setItems(Array.isArray(result.items) ? result.items : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [reload]);
  function beginEdit(material: AdminMaterial) {
    setEditingId(material.id);
    setForm({
      name: material.name,
      slug: material.slug,
      category: material.category,
      description: material.description,
    });
    document
      .getElementById("material-form")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    const existing = editingId
      ? items.find((item) => item.id === editingId)
      : undefined;
    try {
      await request(
        editingId ? `admin/materials/${editingId}` : "admin/materials",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({
            ...form,
            active: existing?.active ?? true,
            image_url: existing?.image_url ?? null,
          }),
        },
      );
      setForm(blank);
      setEditingId(null);
      setMessage(editingId ? "Material details saved." : "Material added.");
      setReload((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save material.");
    } finally {
      setBusy(false);
    }
  }
  async function savePrice(id: number) {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await request(`admin/materials/${id}/price`, {
        method: "POST",
        body: JSON.stringify({ price_per_kg: priceValue }),
      });
      setPriceId(null);
      setPriceValue("");
      setMessage("Rate updated.");
      setReload((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update rate.");
    } finally {
      setBusy(false);
    }
  }
  async function hide(material: AdminMaterial) {
    if (
      !confirm(
        `Hide ${material.name} from the public list? Existing enquiries will remain.`,
      )
    )
      return;
    try {
      await request(`admin/materials/${material.id}`, { method: "DELETE" });
      setMessage(`${material.name} is hidden from the public list.`);
      setReload((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update material.",
      );
    }
  }
  function setName(value: string) {
    setForm((current) => ({
      ...current,
      name: value,
      slug: value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
    }));
  }
  return (
    <div>
      <h1>Materials & rates</h1>
      <p className="admin-subtitle">
        Manage the public material list and record current buying prices.
      </p>
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="notice notice--success" role="status">
          <Check size={15} aria-hidden="true" /> {message}
        </p>
      )}
      <form id="material-form" className="admin-form" onSubmit={save}>
        <h2>{editingId ? "Edit material" : "Add a material"}</h2>
        <div className="field">
          <label htmlFor="material-name">Name</label>
          <input
            id="material-name"
            value={form.name}
            required
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="material-category">Category</label>
          <input
            id="material-category"
            value={form.category}
            maxLength={80}
            onChange={(event) =>
              setForm({ ...form, category: event.target.value })
            }
          />
        </div>
        <div className="field" style={{ gridColumn: "1 / -1" }}>
          <label htmlFor="material-description">Description</label>
          <textarea
            id="material-description"
            value={form.description}
            maxLength={1000}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
          />
        </div>
        <div className="admin-actions" style={{ gridColumn: "1 / -1" }}>
          <button className="btn btn--primary" disabled={busy}>
            {busy ? (
              "Saving…"
            ) : (
              <>
                {editingId ? (
                  <Save size={16} aria-hidden="true" />
                ) : (
                  <Plus size={16} aria-hidden="true" />
                )}
                {editingId ? "Save material" : "Add material"}
              </>
            )}
          </button>
          {editingId && (
            <button
              className="btn btn--outline"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(blank);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="admin-section-title">
        <h2>Current list</h2>
        <button
          className="btn btn--outline btn--small"
          onClick={() => setReload((value) => value + 1)}
          disabled={loading}
        >
          <RefreshCw size={14} aria-hidden="true" /> Refresh
        </button>
      </div>
      {loading ? (
        <div className="loading-state" role="status">
          Loading materials…
        </div>
      ) : items.length ? (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Material</th>
                <th scope="col">Description</th>
                <th scope="col">Rate / kg</th>
                <th scope="col">Updated</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((material) => (
                <tr key={material.id}>
                  <td>
                    <strong>{material.name}</strong>
                    <br />
                    <span className="muted">
                      {material.category}
                      {!material.active && " · Hidden"}
                    </span>
                  </td>
                  <td>{material.description}</td>
                  <td>
                    {material.price_per_kg
                      ? `₹${Number(material.price_per_kg).toFixed(2)}`
                      : "Not set"}
                    {priceId === material.id && (
                      <div className="admin-actions" style={{ marginTop: 6 }}>
                        <label
                          className="sr-only"
                          htmlFor={`price-${material.id}`}
                        >
                          Price per kg
                        </label>
                        <input
                          id={`price-${material.id}`}
                          className="control"
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={priceValue}
                          onChange={(event) =>
                            setPriceValue(event.target.value)
                          }
                          placeholder="₹ / kg"
                        />
                        <button
                          className="btn btn--primary btn--small"
                          disabled={busy || !priceValue}
                          onClick={() => void savePrice(material.id)}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn--outline btn--small"
                          onClick={() => setPriceId(null)}
                          aria-label="Cancel rate edit"
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </td>
                  <td>
                    {material.price_updated_at
                      ? new Date(material.price_updated_at).toLocaleDateString(
                          "en-IN",
                        )
                      : "—"}
                  </td>
                  <td>
                    <div className="admin-actions">
                      {priceId !== material.id && (
                        <button
                          className="btn btn--light btn--small"
                          onClick={() => {
                            setPriceId(material.id);
                            setPriceValue(material.price_per_kg || "");
                          }}
                        >
                          Set rate
                        </button>
                      )}
                      <button
                        className="btn btn--outline btn--small"
                        onClick={() => beginEdit(material)}
                      >
                        Edit
                      </button>
                      {material.active && (
                        <button
                          className="btn btn--danger btn--small"
                          onClick={() => void hide(material)}
                          aria-label={`Hide ${material.name}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">No materials are available to manage.</div>
      )}
    </div>
  );
}

function GalleryAdmin() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [caption, setCaption] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    setLoading(true);
    request<{ items: GalleryItem[] }>("admin/gallery")
      .then((data) => setItems(Array.isArray(data.items) ? data.items : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [refresh]);
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const file = (
      event.currentTarget.elements.namedItem("image") as HTMLInputElement
    ).files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.set("file", file);
    setBusy(true);
    try {
      const uploaded = await request<{ url: string }>("admin/uploads", {
        method: "POST",
        body: formData,
      });
      setUrl(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  async function add() {
    if (!url || !caption.trim()) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await request("admin/gallery", {
        method: "POST",
        body: JSON.stringify({
          image_url: url,
          caption: caption.trim(),
          source_type: "owner_uploaded",
        }),
      });
      setUrl("");
      setCaption("");
      setMessage("Photo added to the public gallery.");
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save photo.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: GalleryItem) {
    if (
      !confirm(
        `Remove “${item.caption}” from the gallery and delete its stored image?`,
      )
    )
      return;
    try {
      await request(`admin/gallery/${item.id}`, { method: "DELETE" });
      setMessage("Gallery image removed.");
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove image.");
    }
  }
  async function editCaption(item: GalleryItem) {
    const nextCaption = prompt("Gallery caption", item.caption);
    if (nextCaption === null) return;
    try {
      await request(`admin/gallery/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ caption: nextCaption }),
      });
      setMessage("Caption updated.");
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update caption.",
      );
    }
  }
  return (
    <div>
      <h1>Gallery</h1>
      <p className="admin-subtitle">
        Manage genuine business photos shown on the public website.
      </p>
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="notice notice--success" role="status">
          <Check size={15} aria-hidden="true" /> {message}
        </p>
      )}
      <form className="admin-form" onSubmit={upload}>
        <h2>Upload a photo</h2>
        <div className="field">
          <label htmlFor="gallery-file">
            Photo · JPG, PNG or WebP · max 5 MB
          </label>
          <input
            id="gallery-file"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="gallery-caption">Caption</label>
          <input
            id="gallery-caption"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            required
            maxLength={250}
          />
        </div>
        <button className="btn btn--primary" disabled={busy}>
          <Upload size={16} aria-hidden="true" />{" "}
          {busy ? "Uploading…" : "Upload photo"}
        </button>
        {url && (
          <div className="upload-preview" style={{ gridColumn: "1 / -1" }}>
            <img src={url} alt="Selected gallery photo preview" />
            <div>
              <strong>Photo uploaded</strong>
              <p
                className="muted"
                style={{ margin: "3px 0 9px", fontSize: ".82rem" }}
              >
                Add it to the public gallery when ready.
              </p>
              <button
                type="button"
                className="btn btn--primary btn--small"
                disabled={busy}
                onClick={() => void add()}
              >
                Add to gallery
              </button>
            </div>
            <button
              type="button"
              className="btn btn--outline btn--small"
              onClick={() => setUrl("")}
              aria-label="Discard uploaded photo"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </form>
      <div className="admin-section-title">
        <h2>Published images</h2>
        <button
          className="btn btn--outline btn--small"
          onClick={() => setRefresh((value) => value + 1)}
          disabled={loading}
        >
          <RefreshCw size={14} aria-hidden="true" /> Refresh
        </button>
      </div>
      {loading ? (
        <div className="loading-state" role="status">
          Loading gallery…
        </div>
      ) : items.length ? (
        <div className="admin-card-grid">
          {items.map((item) => (
            <article className="admin-photo-card" key={item.id}>
              <img src={item.image_url} alt={item.caption} loading="lazy" />
              <div className="admin-photo-card-body">
                <strong>{item.caption}</strong>
                <div className="admin-actions" style={{ marginTop: 12 }}>
                  <button
                    className="btn btn--outline btn--small"
                    onClick={() => void editCaption(item)}
                  >
                    Edit caption
                  </button>
                  <button
                    className="btn btn--danger btn--small"
                    onClick={() => void remove(item)}
                  >
                    <Trash2 size={14} aria-hidden="true" /> Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          No business photos published yet. Illustrative stock images on the
          public gallery are managed separately.
        </div>
      )}
    </div>
  );
}

function SettingsAdmin() {
  const business = useBusiness();
  const [values, setValues] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    request<{ settings: Record<string, string> }>("admin/settings")
      .then((data) => setValues(data.settings || {}))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const fields: Record<string, string> = {
    business_name: "Business name",
    established: "Established year",
    address: "Shop address",
    phone: "Phone",
    whatsapp: "WhatsApp number",
    email: "Email",
    working_hours: "Opening hours",
    service_area: "Service area",
    pickup_minimum_kg: "Minimum pickup quantity (kg)",
    pickup_policy: "Pickup charges policy",
    weighing: "Weighing method",
    payment_methods: "Payment methods",
    homepage_headline: "Homepage headline",
    homepage_intro: "Homepage introduction",
    about_description: "About the business",
    service_households: "Household service description",
    service_businesses: "Business service description",
    service_pickup: "Pickup service description",
    service_weighing: "Weighing service description",
    announcement: "Public announcement (optional)",
    facebook_url: "Facebook URL (optional)",
    instagram_url: "Instagram URL (optional)",
    map_url: "Map directions URL (optional)",
  };
  const optionalFields = new Set([
    "homepage_headline", "homepage_intro", "about_description",
    "service_households", "service_businesses", "service_pickup",
    "service_weighing", "announcement", "facebook_url", "instagram_url", "map_url",
  ]);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await request("admin/settings", {
        method: "PUT",
        body: JSON.stringify(values),
      });
      if (await business.refresh(true)) {
        setMessage("Business information saved and public content refreshed.");
      } else {
        setError(
          "Settings were saved, but public content could not be refreshed. Retry loading business information.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <h1>Business settings</h1>
      <p className="admin-subtitle">
        These details appear across the public website. Keep them accurate and
        confirmed.
      </p>
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="notice notice--success" role="status">
          <Check size={15} aria-hidden="true" /> {message}
        </p>
      )}
      {loading ? (
        <div className="loading-state" role="status">
          Loading business settings…
        </div>
      ) : (
        <form className="admin-form" onSubmit={save}>
          <h2>Public business information</h2>
          {Object.entries(fields).map(([key, label]) => (
            <div className="field" key={key}>
              <label htmlFor={`setting-${key}`}>{label}</label>
              {key.endsWith("_description") || key.endsWith("_intro") ||
              key === "pickup_policy" || key === "announcement" ? (
                <textarea
                  id={`setting-${key}`}
                  value={values[key] || ""}
                  onChange={(event) =>
                    setValues({ ...values, [key]: event.target.value })
                  }
                  maxLength={1000}
                  required={!optionalFields.has(key)}
                />
              ) : (
                <input
                  id={`setting-${key}`}
                  value={values[key] || ""}
                  onChange={(event) =>
                    setValues({ ...values, [key]: event.target.value })
                  }
                  maxLength={1000}
                  type={["facebook_url", "instagram_url", "map_url"].includes(key) ? "url" : key === "email" ? "email" : "text"}
                  required={!optionalFields.has(key)}
                />
              )}
            </div>
          ))}
          <button className="btn btn--primary" disabled={busy}>
            <Save size={16} aria-hidden="true" />{" "}
            {busy ? "Saving…" : "Save settings"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function Admin() {
  const [owner, setOwner] = useState<Login | null>(null);
  const [checked, setChecked] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    request<Login>("auth/me")
      .then((data) => setOwner(data.email ? data : null))
      .catch(() => setOwner(null))
      .finally(() => setChecked(true));
  }, []);
  async function logout() {
    setLogoutError("");
    try {
      await request("auth/logout", { method: "POST" });
      setOwner(null);
      navigate("/admin");
    } catch (err) {
      setLogoutError(
        err instanceof Error ? err.message : "Could not sign out.",
      );
    }
  }
  if (!checked)
    return (
      <div className="admin-page">
        <div className="loading-state" role="status" style={{ margin: 30 }}>
          Checking owner session…
        </div>
      </div>
    );
  if (!owner) return <LoginPage onLogin={setOwner} />;
  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <AdminBrand />
          <Link className="admin-back" to="/">
            <ArrowLeft size={15} aria-hidden="true" /> View website
          </Link>
        </div>
        <div className="admin-topbar-left">
          <div className="admin-topbar-meta">
            <strong>{owner.email}</strong>
            <small>Owner account</small>
          </div>
          <button
            className="btn btn--outline btn--small"
            onClick={() => void logout()}
          >
            <LogOut size={15} aria-hidden="true" /> Sign out
          </button>
        </div>
      </header>
      <nav className="admin-mobile-nav" aria-label="Admin sections">
        {adminNav.map(([label, to, Icon]) => (
          <NavLink key={to} to={to} end={to === "/admin"}>
            <Icon size={15} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-workspace">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-label">Manage website</div>
          <nav className="admin-nav" aria-label="Admin sections">
            {adminNav.map(([label, to, Icon]) => (
              <NavLink key={to} to={to} end={to === "/admin"}>
                <Icon size={17} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="admin-content">
          {logoutError && (
            <p className="notice notice--error" role="alert">
              {logoutError}
            </p>
          )}
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="materials" element={<MaterialsAdmin />} />
            <Route path="gallery" element={<GalleryAdmin />} />
            <Route path="settings" element={<SettingsAdmin />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
