import { MapPin, Scale, WalletCards } from "lucide-react";
import SectionTitle from "../components/SectionTitle";
import { useBusiness } from "../BusinessContext";

export default function About() {
  const business = useBusiness();
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle
          eyebrow="About the business"
          title={business.business_name && business.established
            ? `${business.business_name} · established ${business.established}.`
            : "About the business"}
          description={
            business.about_description ||
            (business.business_name && business.address
              ? `${business.business_name} is based at ${business.address}`
              : "Business information could not be loaded. Please retry using the notice above.")
          }
        />
        <div className="about-intro">
          <aside className="about-aside">
            <div className="eyebrow" style={{ color: "var(--acid)" }}>
              At a glance
            </div>
            {business.business_name && (
              <h2 className="serif">{business.business_name}</h2>
            )}
            {business.address && (
              <p>
                <MapPin size={16} aria-hidden="true" /> {business.address}
              </p>
            )}
            {business.established && (
              <p>Established {business.established}</p>
            )}
          </aside>
          <div className="about-copy">
            <p>
              {business.about_description || "Business details are being updated."} {business.service_area || "Contact the shop to confirm the service area."}{" "}
              {business.pickup_minimum_kg
                ? `Pickup requests require at least ${business.pickup_minimum_kg} kg.`
                : "Contact the shop to confirm the pickup minimum."}
            </p>
            <p>
              {business.weighing || "Current weighing details are unavailable."}{" "}
              {business.payment_methods
                ? `Payment is by ${business.payment_methods}.`
                : "Current payment details are unavailable."}{" "}
              {business.pickup_policy}
            </p>
            <div className="timeline">
              <div className="timeline-item">
                <strong>{business.established || "—"}</strong>
                <p>Year established</p>
              </div>
              <div className="timeline-item">
                <strong>{business.pickup_minimum_kg ? `${business.pickup_minimum_kg} kg` : "—"}</strong>
                <p>Minimum for pickup requests</p>
              </div>
              <div className="timeline-item">
                <strong>{business.service_area || "—"}</strong>
                <p>Pickup service area</p>
              </div>
            </div>
          </div>
        </div>
        <div className="section-head" style={{ marginTop: 80 }}>
          <div>
            <div className="eyebrow">How we work</div>
            <h2>Clear weighing and payment.</h2>
          </div>
        </div>
        <div className="service-catalog">
          <article className="catalog-item">
            <Scale size={22} aria-hidden="true" />
            <h3>{business.weighing || "Weighing"}</h3>
            <p>{business.weighing || "Current weighing details are unavailable."}</p>
          </article>
          <article className="catalog-item">
            <WalletCards size={22} aria-hidden="true" />
            <h3>{business.payment_methods || "Payment"}</h3>
            <p>{business.payment_methods || "Current payment details are unavailable."}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
