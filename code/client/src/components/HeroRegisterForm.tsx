import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import type { OjtDomain } from "../types";
import { apiFetch } from "../lib/api";

interface HeroRegisterFormProps {
  domains: OjtDomain[];
  selectedDomainId: number | "";
  onDomainChange: (id: number | "") => void;
}

export default function HeroRegisterForm({
  domains,
  selectedDomainId,
  onDomainChange
}: HeroRegisterFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedReg, setSubmittedReg] = useState<any>(null);

  useEffect(() => {
    if (!selectedDomainId && domains.length > 0) {
      onDomainChange(domains[0].id);
    }
  }, [domains, selectedDomainId, onDomainChange]);

  const selectedDomain = domains.find((d) => d.id === selectedDomainId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const cleanPhone = mobile.replace(/\D/g, "").slice(-10);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!selectedDomainId) {
      setError("Please select a career domain.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ registration: any }>("/api/public/registrations", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          mobile: cleanPhone,
          domain_id: selectedDomainId,
          domain_title: selectedDomain?.title || "",
          district: "Ahilyanagar",
          preferred_mode: "Ahilyanagar IT Branch"
        })
      });
      setSubmittedReg(res.registration);
    } catch (err: any) {
      setError(err.message || "Could not submit registration.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSubmittedReg(null);
    setFullName("");
    setEmail("");
    setMobile("");
    setError("");
  }

  if (submittedReg) {
    return (
      <div className="register-card" id="register-form">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: "#059669",
            fontWeight: 800,
            fontSize: 12.5,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 8
          }}
        >
          <CheckCircle2 size={18} /> Registration Received
        </div>
        <h2 style={{ marginBottom: 6 }}>Thank you, {submittedReg.full_name}!</h2>
        <p className="register-sub">
          Your Ahilyanagar OJT application has been saved. Keep your Reference ID:
        </p>

        <div
          style={{
            background: "#f0f9ff",
            border: "1px dashed #0284c7",
            borderRadius: 12,
            padding: 16,
            marginBottom: 16
          }}
        >
          <div style={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>Registration ID</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#0369a1", letterSpacing: "0.03em" }}>
            {submittedReg.reg_code}
          </div>
          <div style={{ fontSize: 13.5, color: "#1e293b", marginTop: 8 }}>
            <strong>Career Domain:</strong> {submittedReg.domain_title}
            <br />
            <strong>Location:</strong> Ahilyanagar IT Branch (Pune HQ Certificate)
          </div>
        </div>

        <p style={{ fontSize: 13, color: "#475569", marginBottom: 16 }}>
          Our KairoEdge coordinator will call or WhatsApp you shortly with onboarding details. For
          immediate assistance, call <strong>+91 7083642355</strong>.
        </p>

        <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={resetForm}>
          Register Another Student
        </button>
      </div>
    );
  }

  return (
    <div className="register-card" id="register-form">
      <div className="step-kicker">OJT REGISTRATION · AHILYANAGAR IT BRANCH</div>
      <h2>Register for OJT</h2>
      <p className="register-sub">
        Work at our Ahilyanagar IT Branch · Earn Pune Corporate Certificate
      </p>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="ojt-name">
            Full Name *
          </label>
          <input
            id="ojt-name"
            className="form-control"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ojt-email">
            Email Address *
          </label>
          <input
            id="ojt-email"
            type="email"
            className="form-control"
            placeholder="yourname@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ojt-mobile">
            Mobile Number *
          </label>
          <input
            id="ojt-mobile"
            className="form-control"
            placeholder="10-digit Indian mobile number"
            maxLength={14}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ojt-domain">
            Career Domain *
          </label>
          <select
            id="ojt-domain"
            className="form-control"
            value={selectedDomainId}
            onChange={(e) => onDomainChange(e.target.value ? Number(e.target.value) : "")}
            required
          >
            <option value="">Choose one career domain</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%", padding: "13px", marginTop: 4 }}
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Register for OJT"} <ArrowRight size={16} />
        </button>

        <div
          style={{
            marginTop: 12,
            fontSize: 12,
            color: "#64748b",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6
          }}
        >
          <Sparkles size={13} color="#0284c7" /> Official Pune HQ Corporate IT Certificate Included
        </div>
      </form>
    </div>
  );
}
