import type { Material } from "../api";
import { Package, Recycle } from "lucide-react";
import { Link } from "react-router-dom";

export default function MaterialCards({ items }: { items: Material[] }) {
  if (!items.length)
    return (
      <div className="empty-state">
        Material listings are being updated. Contact us to ask about an item.
      </div>
    );

  return (
    <div className="material-grid">
      {items.map((material, index) => (
        <article className="material-card" key={material.id}>
          <div className="material-image">
            {material.image_url ? (
              <img
                src={material.image_url}
                alt={`${material.name} material`}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="material-placeholder" aria-hidden="true">
                {index % 2 ? <Package size={38} /> : <Recycle size={38} />}
              </div>
            )}
          </div>
          <div className="material-content">
            <span className="eyebrow">{material.category}</span>
            <h3>{material.name}</h3>
            <p>{material.description}</p>
            <div className="material-actions">
              {material.price_per_kg && (
                <div className="material-rate">
                  <span className="material-rate-value">
                    ₹{Number(material.price_per_kg).toFixed(2)} / kg
                  </span>
                  {material.price_updated_at && (
                    <small>
                      Updated{" "}
                      {new Date(material.price_updated_at).toLocaleDateString(
                        "en-IN",
                      )}
                    </small>
                  )}
                </div>
              )}
              <Link
                className="text-link material-cta"
                to={`/contact?material=${encodeURIComponent(material.name)}`}
                aria-label={`Contact for sale of ${material.name}`}
              >
                Contact for sale
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
