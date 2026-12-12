import React from "react";
import { X, CheckCircle2, Clock, Award, ArrowRight } from "lucide-react";
import type { OjtDomain } from "../types";

interface DomainModalProps {
  domain: OjtDomain | null;
  onClose: () => void;
  onSelect: (domainId: number) => void;
}

export default function DomainModal({ domain, onClose, onSelect }: DomainModalProps) {
  if (!domain) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <span className="domain-badge">{domain.category}</span>
        <h2 style={{ fontSize: 24, marginBottom: 6 }}>{domain.title}</h2>
        <p style={{ color: "#475569", marginTop: 0, marginBottom: 18 }}>{domain.short_desc}</p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 14,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            padding: "12px 16px",
            marginBottom: 20,
            fontSize: 13.5,
            fontWeight: 600
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Clock size={16} color="#0284c7" /> {domain.duration_hours} Hours ({domain.training_days} Days)
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Award size={16} color="#0284c7" /> {domain.daily_hours}
          </span>
        </div>

        <h3 style={{ fontSize: 16, marginBottom: 10 }}>What You Will Learn &amp; Practice</h3>
        <ul style={{ listStyle: "none", padding: 0, margin: "0 0 20px" }}>
          {domain.syllabus.map((item, idx) => (
            <li
              key={idx}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
                marginBottom: 8,
                fontSize: 14,
                color: "#334155"
              }}
            >
              <CheckCircle2 size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: 3 }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div
          style={{
            background: "#071522",
            color: "#fff",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#38bdf8",
              marginBottom: 4
            }}
          >
            Final Mentored Team Project
          </div>
          <div style={{ fontSize: 14, color: "#e2e8f0" }}>{domain.final_project}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onSelect(domain.id);
              onClose();
            }}
          >
            Register in This Domain <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
