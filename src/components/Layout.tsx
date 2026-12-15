import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  Clock3,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { phoneHref, useBusiness, whatsappHref } from "../BusinessContext";
import SEO from "./SEO";

const links = [
  ["About", "/about"],
  ["Materials", "/materials"],
  ["Prices", "/prices"],
  ["Services", "/services"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
] as const;

function Brand() {
  const business = useBusiness();
  return (
    <Link
      className="brand"
      to="/"
      aria-label={`${business.business_name || "Business"} home`}
    >
      <span className="brand-mark" aria-hidden="true">
        R.H
      </span>
      <span className="brand-wordmark">
        {business.business_name}
        <small>{business.established ? `EST. ${business.established}` : ""}</small>
      </span>
    </Link>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const business = useBusiness();
  const location = useLocation();
  const seoPath = location.pathname === "/" ? "/" : location.pathname.replace(/\/+$/, "");
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <>
      <SEO path={seoPath || "/"} />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="utility-bar">
        <div className="wrap utility-inner">
          <p>
            <MapPin size={13} aria-hidden="true" /> {business.address}
          </p>
          <div className="utility-links">
            {business.phone && (
              <a href={phoneHref(business.phone)}>
                <Phone size={13} aria-hidden="true" /> {business.phone}
              </a>
            )}
            {business.whatsapp && (
              <a href={whatsappHref(business.whatsapp)} target="_blank" rel="noreferrer">
                <MessageCircle size={14} aria-hidden="true" /> WhatsApp
              </a>
            )}
            {business.working_hours && (
              <span>
                <Clock3 size={13} aria-hidden="true" /> {business.working_hours}
              </span>
            )}
          </div>
        </div>
      </div>
      {business.error && (
        <div className="wrap">
          <p className="notice notice--error" role="alert">
            Current business information could not be loaded. {business.error}{" "}
            <button className="text-link" onClick={() => void business.refresh(true)}>
              Retry
            </button>
          </p>
        </div>
      )}
      {business.announcement && (
        <div className="wrap notice" role="status">{business.announcement}</div>
      )}
      <header className="site-header">
        <div className="wrap nav-inner">
          <Brand />
          <nav className="primary-nav" aria-label="Main navigation">
            {links.map(([label, path]) => (
              <NavLink key={path} to={path}>
                {label}
              </NavLink>
            ))}
            <Link className="btn btn--primary" to="/pickup">
              Arrange pickup <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </nav>
          <button
            type="button"
            className="menu-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        {open && (
          <nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {links.map(([label, path]) => (
              <NavLink key={path} to={path}>
                {label}
              </NavLink>
            ))}
            <Link className="btn btn--primary" to="/pickup">
              Arrange pickup <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </nav>
        )}
      </header>
      <main id="main-content" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <div className="brand" aria-label={business.business_name}>
                <span className="brand-mark" aria-hidden="true">
                  R.H
                </span>
                <span className="brand-wordmark" style={{ color: "#fff" }}>
                  {business.business_name}
                  <small style={{ color: "#c9d2c7" }}>
                    {business.established ? `EST. ${business.established}` : ""}
                  </small>
                </span>
              </div>
              <p className="footer-copy">
                {business.homepage_intro || business.service_area || ""}
              </p>
            </div>
            <div>
              <span className="footer-label">Navigate</span>
              <div className="footer-links">
                {links.slice(0, 5).map(([label, path]) => (
                  <Link key={path} to={path}>
                    {label}
                  </Link>
                ))}
                <Link to="/pickup">Request a pickup</Link>
              </div>
            </div>
            <div>
              <span className="footer-label">Visit & contact</span>
              <div className="footer-links">
                <span>{business.address}</span>
                {business.phone && (
                  <a href={phoneHref(business.phone)}>{business.phone}</a>
                )}
                {business.email && (
                  <a href={`mailto:${business.email}`}>{business.email}</a>
                )}
                {business.facebook_url && (
                  <a href={business.facebook_url} target="_blank" rel="noreferrer">Facebook</a>
                )}
                {business.instagram_url && (
                  <a href={business.instagram_url} target="_blank" rel="noreferrer">Instagram</a>
                )}
                {business.map_url && (
                  <a href={business.map_url} target="_blank" rel="noreferrer">Directions</a>
                )}
                <span>{business.working_hours}</span>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {business.business_name}
            </span>
            <span>
              Business details are maintained by the owner.
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
