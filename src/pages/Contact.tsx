import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import SectionTitle from "../components/SectionTitle";
import { phoneHref, useBusiness, whatsappHref } from "../BusinessContext";

export default function Contact() {
  const business = useBusiness();
  const [searchParams] = useSearchParams();
  const material = searchParams.get("material")?.trim();
  const query = encodeURIComponent(business.address || "");
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle
          eyebrow="Contact the shop"
          title="Let’s talk materials and rates."
          description={material
            ? `You are asking about ${material}. Call or message us to confirm whether we can buy it and its current rate.`
            : "Call or message us about materials, current buying prices, bulk quantities, or pickup arrangements."}
        />
        {material && (
          <p className="notice" role="status">
            Sale enquiry for <strong>{material}</strong>. Choose a contact option
            below to ask about today’s buying rate.
          </p>
        )}
        <div className="contact-grid">
          <div className="panel panel-pad contact-details">
            {business.phone && (
              <div className="contact-row">
                <Phone size={20} aria-hidden="true" />
                <div>
                  <strong>Call the shop</strong>
                  <p><a href={phoneHref(business.phone)}>{business.phone}</a></p>
                </div>
              </div>
            )}
            {business.whatsapp && (
              <div className="contact-row">
                <MessageCircle size={20} aria-hidden="true" />
                <div>
                  <strong>WhatsApp</strong>
                  <p>
                    <a
                      href={whatsappHref(
                        business.whatsapp,
                        material ? `I would like to sell ${material}. Please share today's buying rate.` : undefined,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {business.whatsapp} <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </p>
                </div>
              </div>
            )}
            {business.email && (
              <div className="contact-row">
                <Mail size={20} aria-hidden="true" />
                <div>
                  <strong>Email</strong>
                  <p><a href={`mailto:${business.email}`}>{business.email}</a></p>
                </div>
              </div>
            )}
            {business.address && (
              <div className="contact-row">
                <MapPin size={20} aria-hidden="true" />
                <div>
                  <strong>Shop address</strong>
                  <p>{business.address}</p>
                </div>
              </div>
            )}
            {business.working_hours && (
              <div className="contact-row">
                <Clock3 size={20} aria-hidden="true" />
                <div>
                  <strong>Opening hours</strong>
                  <p>{business.working_hours}</p>
                </div>
              </div>
            )}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                marginTop: 23,
              }}
            >
              {business.phone && (
                <a className="btn btn--primary" href={phoneHref(business.phone)}>
                  Call now
                </a>
              )}
              <Link className="btn btn--outline" to="/pickup">
                Request pickup
              </Link>
            </div>
          </div>
          <div className="contact-location">
            <div className="contact-location-top">
              <span className="mono">{business.service_area || "Shop location"}</span>
              <MapPin size={38} strokeWidth={1.3} aria-hidden="true" />
            </div>
            <div className="contact-location-copy">
              <span className="eyebrow">Shop location</span>
              <h2>Find the shop.</h2>
              {business.address && (
                <>
                  <p>{business.address}</p>
                  <a
                    className="btn btn--acid"
                    href={business.map_url || `https://www.google.com/maps/search/?api=1&query=${query}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Get directions <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </>
              )}
            </div>
            <div className="contact-location-foot">
              <Clock3 size={16} aria-hidden="true" />
              {business.working_hours && <span>{business.working_hours}</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
