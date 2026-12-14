import { Link } from "react-router-dom";
import {
  ArrowRight,
  House,
  MapPin,
  Scale,
  Store,
  Truck,
  WalletCards,
} from "lucide-react";
import SectionTitle from "../components/SectionTitle";
import { useBusiness } from "../BusinessContext";

export default function Services() {
  const business = useBusiness();
  const services = [
    [
      House,
      "Household materials",
      business.service_households,
    ],
    [
      Store,
      "Commercial materials",
      business.service_businesses,
    ],
    [
      Truck,
      "Pickup",
      business.service_area && business.pickup_minimum_kg
        ? `${business.service_area} Minimum quantity: ${business.pickup_minimum_kg} kg. ${business.service_pickup || ""}`
        : business.service_pickup,
    ],
    [
      Scale,
      "Digital weighing",
      business.service_weighing || business.weighing,
    ],
  ];
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle
          eyebrow="Collection & trading"
          title="A straightforward route for recyclable scrap."
          description="Bring materials to the shop or request collection. Contact us to confirm material acceptance and current buying rates."
        />
        <div className="service-list">
        {services.filter(([, , copy]) => copy).map(([Icon, title, copy]: any, index) => (
            <article className="service-line" key={title}>
              <span className="service-icon">
                <Icon size={23} aria-hidden="true" />
              </span>
              <div>
                <div className="mono muted">0{index + 1}</div>
                <h2>{title}</h2>
                <p>{copy}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="split-feature" style={{ marginTop: 60 }}>
          <div>
            <div className="eyebrow">Pickup terms</div>
            <h2>Know the minimum before you book.</h2>
            <p>
              {business.pickup_minimum_kg
                ? `Minimum pickup quantity is ${business.pickup_minimum_kg} kg.`
                : "Current pickup minimum is unavailable."}{" "}
              {business.pickup_policy}
            </p>
            <Link to="/pickup" className="btn btn--primary">
              Start a pickup request <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="panel panel-pad">
            <div className="contact-row">
              <MapPin size={21} aria-hidden="true" />
              <div>
                <strong>Pickup area</strong>
                <p>{business.service_area || "Current service area is unavailable."}</p>
              </div>
            </div>
            <div className="contact-row">
              <Scale size={21} aria-hidden="true" />
              <div>
                <strong>Weighing</strong>
                <p>{business.weighing || "Current weighing details are unavailable."}</p>
              </div>
            </div>
            <div className="contact-row" style={{ border: 0 }}>
              <WalletCards size={21} aria-hidden="true" />
              <div>
                <strong>Payment</strong>
                <p>
                  {business.payment_methods
                    ? `${business.payment_methods} after weighing`
                    : "Current payment details are unavailable."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
