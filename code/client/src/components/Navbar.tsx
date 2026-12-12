import React, { useState } from "react";
import { ArrowRight, Menu, Phone, X } from "lucide-react";

interface NavbarProps {
  phone?: string;
}

export default function Navbar({ phone = "7083642355" }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const phoneClean = phone.replace(/\D/g, "");

  function jumpTo(id: string) {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#top"
          className="brand-lockup"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: "auto" });
          }}
        >
          <img
            src="/kairoedge-logo-badge.jpg"
            alt="KairoEdge Technologies Pvt. Ltd."
            className="brand-logo-circle"
          />
          <div className="brand-text">
            <span className="brand-name">KAIROEDGE TECHNOLOGIES</span>
            <span className="brand-sub">Pune HQ · Ahilyanagar Branch</span>
          </div>
        </a>

        <nav className="nav-links" aria-label="Primary Navigation">
          <button type="button" className="nav-link-btn" onClick={() => jumpTo("about-ojt")}>
            About OJT
          </button>
          <button type="button" className="nav-link-btn" onClick={() => jumpTo("domains")}>
            Domains
          </button>
          <button type="button" className="nav-link-btn" onClick={() => jumpTo("training")}>
            Training
          </button>
          <button type="button" className="nav-link-btn" onClick={() => jumpTo("fees")}>
            Fees
          </button>
          <button type="button" className="nav-link-btn" onClick={() => jumpTo("consulting")}>
            Consulting
          </button>
        </nav>

        <div className="header-actions">
          <a
            href={`tel:+91${phoneClean}`}
            className="btn btn-outline nav-phone-btn"
          >
            <Phone size={14} color="#0284c7" /> +91 {phone}
          </a>
          <button type="button" className="btn btn-primary" onClick={() => jumpTo("register-form")}>
            Register now <ArrowRight size={15} />
          </button>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <button type="button" className="mobile-nav-item" onClick={() => jumpTo("about-ojt")}>
            About OJT
          </button>
          <button type="button" className="mobile-nav-item" onClick={() => jumpTo("domains")}>
            Career Domains
          </button>
          <button type="button" className="mobile-nav-item" onClick={() => jumpTo("training")}>
            Training &amp; Assessment
          </button>
          <button type="button" className="mobile-nav-item" onClick={() => jumpTo("fees")}>
            Fee Structure
          </button>
          <button type="button" className="mobile-nav-item" onClick={() => jumpTo("consulting")}>
            Consulting &amp; Contact
          </button>
          <div className="mobile-drawer-actions">
            <a href={`tel:+91${phoneClean}`} className="btn btn-outline" style={{ width: "100%" }}>
              <Phone size={15} color="#0284c7" /> Call +91 {phone}
            </a>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: "100%" }}
              onClick={() => jumpTo("register-form")}
            >
              Register now <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
