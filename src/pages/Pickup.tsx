import { useState } from "react";
import { ArrowRight, Check, MapPin, Scale, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { request } from "../api";
import SectionTitle from "../components/SectionTitle";
import { phoneHref, useBusiness } from "../BusinessContext";

export default function Pickup() {
  const business = useBusiness();
  const minimumKg = Number(business.pickup_minimum_kg);
  const minimumReady = Number.isFinite(minimumKg) && minimumKg > 0;
  const materials = business.materials;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const loading = business.loading;
  const [success, setSuccess] = useState<{ url: string | null; id: number } | null>(
    null,
  );
  const publicLoadError = business.error;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedMaterials = formData.getAll("materials");
    if (!selectedMaterials.length) {
      setError(
        "Choose at least one listed material before sending your pickup request.",
      );
      setBusy(false);
      return;
    }
    try {
      let photo_url: string | undefined;
      const file = formData.get("photo");
      if (file instanceof File && file.size) {
        const upload = new FormData();
        upload.set("file", file);
        const uploaded = await request<{ path: string }>("enquiry-photo", {
          method: "POST",
          body: upload,
        });
        photo_url = uploaded.path;
      }
      const payload = {
        customer_name: formData.get("name"),
        phone: formData.get("phone"),
        address: formData.get("address"),
        area: formData.get("area"),
        pincode: formData.get("pincode"),
        material_ids: selectedMaterials,
        other_material: formData.get("other_material"),
        approx_quantity_kg: formData.get("quantity"),
        preferred_pickup_date: formData.get("date"),
        message: formData.get("message"),
        photo_url,
      };
      const result = await request<{ id: number; whatsapp_url: string | null }>(
        "enquiries",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
      setSuccess({ id: result.id, url: result.whatsapp_url });
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit the request. Please call us.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle
          eyebrow="Pickup request"
          title="Tell us what you have."
          description={business.loading
            ? "Loading pickup details…"
            : business.error
              ? "Pickup details could not be loaded. Please retry before submitting."
              : `${business.service_area} The minimum pickup quantity is ${business.pickup_minimum_kg} kg.`}
        />
        {!business.loading && !minimumReady && (
          <p className="notice notice--error" role="alert">
            The pickup minimum is not configured. Please contact the shop before
            submitting a request.
          </p>
        )}
        {success ? (
          <div className="form-success" role="status">
            <div className="eyebrow" style={{ color: "var(--acid)" }}>
              <Check size={15} aria-hidden="true" /> Request recorded · #
              {success.id}
            </div>
            <h2>Thanks. Your request is with us.</h2>
            <p>
              {success.url
                ? "Your details have been saved. WhatsApp has not sent anything yet. Continue there and tap Send if you want to message us."
                : "Your details have been saved. Contact the shop directly to discuss the request."}
            </p>
            {success.url ? (
              <a
                className="btn btn--acid"
                href={success.url}
                target="_blank"
                rel="noreferrer"
              >
                Continue to WhatsApp <ArrowRight size={16} aria-hidden="true" />
              </a>
            ) : business.phone ? (
              <a className="btn btn--acid" href={phoneHref(business.phone)}>
                Call the shop <ArrowRight size={16} aria-hidden="true" />
              </a>
            ) : (
              <Link className="btn btn--acid" to="/contact">
                Contact the shop <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
            <button
              className="btn btn--outline"
              style={{ marginLeft: 9 }}
              onClick={() => setSuccess(null)}
            >
              Submit another
            </button>
          </div>
        ) : (
          <div className="form-layout">
            <form className="form-panel" onSubmit={submit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="pickup-name">
                    Your name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pickup-name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                  />
                </div>
                <div className="field">
                  <label htmlFor="pickup-phone">
                    Phone number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pickup-phone"
                    name="phone"
                    required
                    inputMode="tel"
                    pattern="[+0-9 ()-]{8,20}"
                    autoComplete="tel"
                  />
                  <small>Use a number where we can reach you.</small>
                </div>
                <div className="field field--full">
                  <label htmlFor="pickup-address">
                    Pickup address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pickup-address"
                    name="address"
                    required
                    minLength={5}
                    autoComplete="street-address"
                  />
                </div>
                <div className="field">
                  <label htmlFor="pickup-area">
                    Area <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pickup-area"
                    name="area"
                    required
                    autoComplete="address-level2"
                  />
                </div>
                <div className="field">
                  <label htmlFor="pickup-pincode">
                    Pincode <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pickup-pincode"
                    name="pincode"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    autoComplete="postal-code"
                  />
                </div>
                <fieldset
                  className="field field--full"
                  style={{ border: 0, margin: 0, padding: 0 }}
                >
                  <legend className="field-label">
                    Material types <span aria-hidden="true">*</span>{" "}
                    <span className="muted" style={{ fontWeight: 400 }}>
                      (select one or more)
                    </span>
                  </legend>
                  {loading ? (
                    <div className="loading-state" role="status">
                      Loading materials…
                    </div>
                  ) : (
                    <div className="check-grid">
                      {materials.map((material) => (
                        <label className="check-option" key={material.id}>
                          <input
                            type="checkbox"
                            name="materials"
                            value={material.id}
                          />
                          {material.name}
                        </label>
                      ))}
                    </div>
                  )}
                  <input
                    id="other_material"
                    name="other_material"
                    placeholder="Other material (optional)"
                    maxLength={150}
                  />
                  <small>
                    The request must include at least one item from the list
                    above.
                  </small>
                </fieldset>
                <div className="field">
                  <label htmlFor="pickup-quantity">
                    Approximate quantity (kg) <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pickup-quantity"
                    name="quantity"
                    type="number"
                    min={minimumReady ? minimumKg : undefined}
                    step="0.5"
                    required
                  />
                  <small>
                    {business.pickup_minimum_kg
                      ? `Minimum pickup quantity: ${business.pickup_minimum_kg} kg.`
                      : "Pickup minimum is unavailable."}
                  </small>
                </div>
                <div className="field">
                  <label htmlFor="pickup-date">Preferred pickup date</label>
                  <input
                    id="pickup-date"
                    name="date"
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="pickup-message">Additional message</label>
                  <textarea
                    id="pickup-message"
                    name="message"
                    rows={4}
                    maxLength={2000}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="pickup-photo">
                    Material photograph{" "}
                    <span className="muted" style={{ fontWeight: 400 }}>
                      (optional, JPG/PNG/WebP, max 5 MB)
                    </span>
                  </label>
                  <input
                    id="pickup-photo"
                    name="photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                  />
                  <small>
                    Only an image that matches these file types is accepted.
                  </small>
                </div>
              </div>
          {(error || publicLoadError) && (
                <p className="notice notice--error" role="alert">
              {error || publicLoadError}
                </p>
              )}
              <button
                disabled={busy || loading || business.loading || !minimumReady}
                className="btn btn--primary"
                type="submit"
                style={{ marginTop: 22 }}
              >
                {busy ? "Sending request…" : "Send pickup request"}{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <p
                className="muted"
                style={{ marginBottom: 0, fontSize: ".8rem" }}
              >
                Your pickup request is saved when submitted. WhatsApp is a
                separate optional step.
              </p>
            </form>
            <aside className="form-aside">
              <div className="eyebrow">
                <MapPin size={15} aria-hidden="true" /> {business.service_area || "Pickup service area"}
              </div>
              <h2>Pickup, with the terms up front.</h2>
              <p>
                {business.service_area || "Pickup service area is unavailable."}{" "}
                {business.pickup_minimum_kg
                  ? `A minimum of ${business.pickup_minimum_kg} kg is required.`
                  : "Pickup minimum is unavailable."}
              </p>
              <div className="contact-row">
                <Truck size={20} aria-hidden="true" />
                <div>
                  <strong>Vehicle charges</strong>
                  <p>
                    {business.pickup_policy}
                  </p>
                </div>
              </div>
              <div className="contact-row" style={{ borderColor: "#49645b" }}>
                <Scale size={20} aria-hidden="true" />
                <div>
                  <strong>At the shop</strong>
                  <p>
                    {[business.weighing, business.payment_methods]
                      .filter(Boolean)
                      .join(" · ") || "Current weighing and payment details are unavailable."}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
