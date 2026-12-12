import React from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "../types";

interface FooterProps {
  settings: SiteSettings;
}

export default function Footer({ settings }: FooterProps) {
  const phone = settings.phone || "7083642355";
  const email = settings.email || "info@kairoedge.com";

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <img
                src="/kairoedge-logo-badge.jpg"
                alt="KairoEdge Logo"
                style={{ height: 48, width: 48, borderRadius: "50%", background: "#fff", objectFit: "cover" }}
              />
              <div>
                <div style={{ fontWeight: 800, color: "#fff", fontSize: 16 }}>
                  KairoEdge Technologies Pvt. Ltd.
                </div>
                <div style={{ fontSize: 12, color: "#38bdf8" }}>
                  Corporate HQ: Pune · Regional IT Branch: Ahilyanagar
                </div>
              </div>
            </div>
            <p style={{ fontSize: 13.5, color: "#94a3b8", maxWidth: 440, margin: 0 }}>
              Complete your internship at our{" "}
              <strong style={{ color: "#e2e8f0" }}>Ahilyanagar IT Company Branch</strong> and earn
              an official corporate IT certificate from{" "}
              <strong style={{ color: "#e2e8f0" }}>KairoEdge Technologies Pvt. Ltd., Pune</strong>.
            </p>
          </div>

          <div>
            <h4 style={{ color: "#fff", marginBottom: 12, fontSize: 15 }}>Quick Navigation</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13.5 }}>
              <a href="#about-ojt">About OJT</a>
              <a href="#domains">Career Domains</a>
              <a href="#training">Training &amp; Assessment</a>
              <a href="#fees">OJT Fee Structure</a>
              <a href="#consulting">Consulting &amp; Contact</a>
            </div>
          </div>

          <div>
            <h4 style={{ color: "#fff", marginBottom: 12, fontSize: 15 }}>Offices &amp; Contact</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13.5 }}>
              <span style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <MapPin size={15} color="#38bdf8" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>
                  <strong>Pune HQ:</strong> Swami Samarth Society, F-14, Sai Chowk, Pashan Sus-road,
                  Pune 411021
                </span>
              </span>
              <span style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <MapPin size={15} color="#38bdf8" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>
                  <strong>IT Branch:</strong> Ahilyanagar, Maharashtra
                </span>
              </span>
              <a href={`tel:+91${phone.replace(/\D/g, "")}`} style={{ display: "flex", alignItems: "center", gap: 8, color: "#38bdf8", fontWeight: 600 }}>
                <Phone size={15} /> +91 {phone}
              </a>
              <a href={`mailto:${email}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Mail size={15} color="#38bdf8" /> {email}
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} KairoEdge Technologies Private Limited (Pune HQ &amp;
            Ahilyanagar IT Branch).
          </span>
          <span>OJT &amp; Internship Programme · Learn. Build. Work with AI.</span>
        </div>
      </div>
    </footer>
  );
}
