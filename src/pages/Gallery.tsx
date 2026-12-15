import SectionTitle from "../components/SectionTitle";
import { useBusiness, type PublicPhoto } from "../BusinessContext";

const examples: PublicPhoto[] = [
  {
    id: -1,
    image_url:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1400&q=85",
    caption: "Materials prepared for recycling",
    source_type: "illustrative",
  },
  {
    id: -2,
    image_url:
      "https://images.unsplash.com/photo-1719600804011-3bff3909b183?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=80&w=1000",
    caption: "Paper and cardboard recovery",
    source_type: "illustrative",
  },
  {
    id: -3,
    image_url:
      "https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=1000&q=80",
    caption: "Sorting reusable materials",
    source_type: "illustrative",
  },
];

export default function Gallery() {
  const business = useBusiness();
  const { loading, error } = business;
  const photos = [...business.gallery, ...examples];
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle
          eyebrow="Gallery"
          title="A closer look at material recovery."
          description="The industry photographs shown here are illustrative and do not depict R.H WASTE PAPER MART. Genuine business photographs may be added by the owner."
        />
        {loading && (
          <div className="loading-state" role="status">
            Loading gallery…
          </div>
        )}
        {error && (
          <p className="notice notice--error" role="alert">
            {error}{" "}
            <button
              className="text-link"
              onClick={() => {
                void business.refresh(true);
              }}
            >
              Retry
            </button>
          </p>
        )}
        <div className="gallery-grid">
          {photos.map((photo) => (
            <figure className="gallery-figure" key={photo.id}>
              <img
                src={photo.image_url}
                alt={`${photo.caption}${photo.source_type === "illustrative" ? " — illustrative industry photograph" : ""}`}
                loading={photo.id === -1 ? "eager" : "lazy"}
                decoding="async"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
              <figcaption>
                <strong>{photo.caption}</strong>
                <small>
                  {photo.source_type === "illustrative"
                    ? "Illustrative industry image · Unsplash"
                    : "R.H Waste Paper Mart · owner photo"}
                </small>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 20, fontSize: ".82rem" }}>
          Illustrative photos are licensed through Unsplash and are not photos
          of our premises, staff, or operations.{" "}
          <a
            className="text-link"
            href="https://unsplash.com/license"
            target="_blank"
            rel="noreferrer"
          >
            Unsplash license
          </a>
        </p>
      </div>
    </section>
  );
}
