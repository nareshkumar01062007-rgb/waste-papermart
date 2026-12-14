import { useBusiness } from "../BusinessContext";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import SectionTitle from "../components/SectionTitle";

export default function Prices() {
  const business = useBusiness();
  const items = business.materials;
  const loading = business.loading;
  const error = business.error;
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle
          eyebrow="Buying rates"
          title="Today’s rate is confirmed directly."
          description="We do not publish a fixed price before the material is assessed. Contact the shop for current rates and bulk enquiries."
        />
        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <div className="loading-state" role="status">
            Loading current rates…
          </div>
        ) : (
          <div className="table-shell">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Material</th>
                  <th scope="col">Buying rate</th>
                  <th scope="col">Last updated</th>
                </tr>
              </thead>
              <tbody>
                {items.map((material) => (
                  <tr key={material.id}>
                    <td>
                      <strong>{material.name}</strong>
                      <br />
                      <span className="muted">{material.description}</span>
                    </td>
                    <td>
                      {material.price_per_kg ? (
                        `₹${Number(material.price_per_kg).toFixed(2)} / kg`
                      ) : (
                        <span className="status-pill">
                          Call for today’s rate
                        </span>
                      )}
                    </td>
                    <td>
                      {material.price_updated_at
                        ? new Date(
                            material.price_updated_at,
                          ).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                  </tr>
                ))}
                {!items.length && (
                  <tr>
                    <td colSpan={3}>
                      No rates are published at the moment. Contact us for
                      current buying prices.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted" style={{ marginTop: 18 }}>
          Rates may change with market conditions and material quality. Bulk
          quotes depend on type and quantity.
        </p>
        <Link className="btn btn--primary" to="/contact">
          Ask about a rate <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
