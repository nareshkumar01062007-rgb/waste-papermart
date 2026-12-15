import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Package,
  Phone,
  Recycle,
} from "lucide-react";
import { phoneHref, useBusiness } from "../BusinessContext";
import MaterialCards from "../components/MaterialCards";

const heroPhoto = "photo-1532996122724-e3c354a0b15b";

export default function Home() {
  const business = useBusiness();
  const materials = business.materials.slice(0, 3);
  const loading = business.loading;
  const materialsError = business.error;

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              {[business.service_area, business.established && `Established ${business.established}`].filter(Boolean).join(" · ") || "Material recovery"}
            </div>
            <h1>
              {business.homepage_headline || <>Good material deserves <em>another life.</em></>}
            </h1>
            <p className="hero-intro">
              {business.homepage_intro || (business.business_name
                ? `${business.business_name} purchases materials currently listed on this website.`
                : "Browse the materials currently listed or contact the business for details.")}
            </p>
            <div className="hero-actions">
              <Link to="/pickup" className="btn btn--acid">
                Arrange a pickup <ArrowRight size={17} aria-hidden="true" />
              </Link>
              {business.phone && (
                <a className="btn btn--outline" href={phoneHref(business.phone)}>
                  <Phone size={16} aria-hidden="true" /> Call {business.phone}
                </a>
              )}
            </div>
            {business.pickup_minimum_kg && (
              <div className="hero-note">
                Pickup minimum · {business.pickup_minimum_kg} kg
              </div>
            )}
          </div>
          <div className="hero-visual">
            <span className="hero-index" aria-hidden="true">
              01 / MATERIALS IN MOTION
            </span>
            <img
              src={`https://images.unsplash.com/${heroPhoto}?auto=format&fit=crop&w=960&q=76`}
              srcSet={`https://images.unsplash.com/${heroPhoto}?auto=format&fit=crop&w=640&q=72 640w, https://images.unsplash.com/${heroPhoto}?auto=format&fit=crop&w=960&q=76 960w, https://images.unsplash.com/${heroPhoto}?auto=format&fit=crop&w=1280&q=76 1280w`}
              sizes="(max-width: 800px) 100vw, 50vw"
              alt="Illustrative image of recyclable materials being sorted; not a photograph of R.H WASTE PAPER MART"
              width={1200}
              height={900}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
            <span className="photo-credit">
              Illustrative industry photograph · Unsplash
            </span>
          </div>
        </div>
      </section>

      {(business.established || business.pickup_minimum_kg || business.payment_methods) && (
        <div className="proof-strip" aria-label="Business information">
          {business.established && (
            <div className="proof-item">
              <span className="proof-number">{business.established}</span>
              <span className="proof-label">Established</span>
            </div>
          )}
          {business.pickup_minimum_kg && (
            <div className="proof-item">
              <span className="proof-number">{business.pickup_minimum_kg} kg</span>
              <span className="proof-label">Minimum quantity for pickup</span>
            </div>
          )}
          {business.payment_methods && (
            <div className="proof-item">
              <span className="proof-number">{business.payment_methods}</span>
              <span className="proof-label">Payment after {business.weighing}</span>
            </div>
          )}
        </div>
      )}

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">Materials listed</div>
              <h2>Materials currently available for enquiry.</h2>
            </div>
            <Link className="text-link" to="/materials">
              Explore materials <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {loading ? (
            <div className="loading-state">Loading current material list…</div>
          ) : (
            <>
              {materialsError && (
                <p className="notice notice--error" role="alert">
                  {materialsError}
                </p>
              )}
            <MaterialCards items={materials} />
            </>
          )}
        </div>
      </section>

      <section className="section section--paper">
        <div className="wrap split-feature">
          <div>
            <div className="eyebrow">Service information</div>
            <h2>Collection and trading details.</h2>
            <p>
              {[business.service_households, business.service_businesses, business.about_description].filter(Boolean).join(" ") || "Service details are being maintained by the business owner."} {business.service_area} {business.pickup_minimum_kg ? `Minimum pickup quantity: ${business.pickup_minimum_kg} kg.` : ""} {business.pickup_policy}
            </p>
            <Link to="/services" className="text-link">
              See collection details{" "}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {business.about_description && <div className="panel panel-pad"><p>{business.about_description}</p></div>}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">A clear process</div>
              <h2>Weigh it. Confirm it. Settle up.</h2>
            </div>
            <p>
              {business.service_households || business.service_businesses || "Contact the business to confirm material acceptance and service options."}
            </p>
          </div>
          <div className="service-catalog">
            {[
              [Recycle, "Households", business.service_households],
              [Package, "Businesses", business.service_businesses],
              [Package, "Pickup", business.service_pickup],
              [Package, "Weighing", business.service_weighing],
            ].filter(([, , description]) => description).map(([Icon, title, description]: any) => (
              <article className="catalog-item" key={title}>
                <Icon size={22} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section--short">
        <div className="wrap">
          <div className="price-banner">
            <div>
              <div className="eyebrow" style={{ color: "var(--forest)" }}>
                Current buying rates
              </div>
              <h2>Ask for today’s price.</h2>
              <p>
                Material rates change with market conditions. Contact us for a
                current quote.
              </p>
            </div>
            <Link className="btn btn--primary" to="/prices">
              View price list <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--forest">
        <div className="wrap split-feature">
          <div>
            <div className="eyebrow" style={{ color: "var(--acid)" }}>
              Visit the business
            </div>
            {business.address && <h2>{business.address}</h2>}
            {business.working_hours && <p>{business.working_hours}</p>}
          </div>
          <div>
            <p>
              {[business.service_area, business.pickup_minimum_kg && `Minimum ${business.pickup_minimum_kg} kg`, business.weighing, business.payment_methods].filter(Boolean).join(" · ")}
            </p>
            <Link to="/contact" className="btn btn--acid">
              Contact the shop <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
