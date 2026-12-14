import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import SectionTitle from "../components/SectionTitle";
import MaterialCards from "../components/MaterialCards";
import { useBusiness } from "../BusinessContext";

export default function Materials() {
  const business = useBusiness();
  const items = business.materials;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All materials");
  const error = business.error;
  const loading = business.loading;
  const categories = useMemo(
    () => ["All materials", ...new Set(items.map((item) => item.category))],
    [items],
  );
  const visible = items.filter((item) => {
    const matchesCategory =
      category === "All materials" || item.category === category;
    const term = query.trim().toLowerCase();
    return (
      matchesCategory &&
      (!term || `${item.name} ${item.description}`.toLowerCase().includes(term))
    );
  });
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle
          eyebrow="Materials we buy"
          title="What are you ready to recycle?"
          description="Browse the current material list. If your item is not shown, contact us to check whether we can accept it."
        />
        <div
          className="material-tools"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10,
            marginBottom: 22,
          }}
        >
          <label
            className="field"
            style={{ position: "relative", flex: "1 1 260px" }}
          >
            <span className="sr-only">Search materials</span>
            <Search
              size={17}
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 15,
                left: 13,
                color: "var(--muted)",
              }}
            />
            <input
              aria-label="Search materials"
              placeholder="Search materials"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              style={{ paddingLeft: 40 }}
            />
          </label>
          <label className="field">
            <span className="sr-only">Filter material category</span>
            <select
              aria-label="Filter material category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categories.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <span className="mono muted" aria-live="polite">
            {visible.length} materials
          </span>
        </div>
        {error && (
          <p className="notice notice--error" role="alert">
            {error} Please contact us directly.
          </p>
        )}
        {loading ? (
          <div className="loading-state" role="status">
            Loading materials…
          </div>
        ) : (
          <MaterialCards items={visible} />
        )}
        <p className="muted" style={{ marginTop: 24 }}>
          Material acceptance and rates may vary. Contact us to confirm before
          arranging collection.
        </p>
      </div>
    </section>
  );
}
