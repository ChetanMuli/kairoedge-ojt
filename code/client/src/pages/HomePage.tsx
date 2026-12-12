import React, { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HeroRegisterForm from "../components/HeroRegisterForm";
import DomainModal from "../components/DomainModal";
import { usePortalData } from "../lib/usePortalData";
import type { OjtDomain } from "../types";

export default function HomePage() {
  const { settings, domains, feePlans } = usePortalData();
  const [selectedDomainId, setSelectedDomainId] = useState<number | "">("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [activeDomainModal, setActiveDomainModal] = useState<OjtDomain | null>(null);

  function jumpToRegister(domainId?: number) {
    if (domainId) setSelectedDomainId(domainId);
    const el = document.getElementById("register-form");
    if (el) {
      el.scrollIntoView({ behavior: "auto", block: "center" });
    }
  }

  const categories = ["All", ...Array.from(new Set(domains.map((d) => d.category)))];
  const visibleDomains =
    categoryFilter === "All" ? domains : domains.filter((d) => d.category === categoryFilter);

  const phone = settings.phone || "7083642355";
  const phoneClean = phone.replace(/\D/g, "");
  const email = settings.email || "info@kairoedge.com";

  return (
    <div id="top">
      <Navbar phone={phone} />

      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="hero-grid-bg" />
        <div className="hero-glow-left" />
        <div className="hero-glow-right" />
        <div className="hero-arc" />
        <div className="hero-arc-inner" />

        <div className="container hero-grid">
          <div>
            <div className="eyebrow-line">
              {settings.hero_eyebrow || "PUNE HQ IT COMPANY · AHILYANAGAR BRANCH OFFICE"}
            </div>
            <h1 className="hero-title">
              On-the-Job Training <span className="accent">(OJT)</span>
              <br />
              <span style={{ fontSize: "0.72em", fontWeight: 700, color: "#e2e8f0" }}>
                Learn. Build. Work with AI.
              </span>
            </h1>
            <p className="hero-subtitle">
              Work &amp; intern right here at our <strong>Ahilyanagar IT Company Branch</strong> —
              and earn an official Corporate IT Company Certificate from{" "}
              <strong>KairoEdge Technologies Pvt. Ltd., Pune HQ</strong>.
            </p>

            <div className="hero-metrics">
              <div className="metric-item">
                <div className="metric-value">{settings.hero_hours || "120+"}</div>
                <div className="metric-label">total hours</div>
              </div>
              <div className="metric-item">
                <div className="metric-value">{settings.hero_daily || "2–4"}</div>
                <div className="metric-label">hours daily</div>
              </div>
              <div className="metric-item">
                <div className="metric-value">{settings.hero_days || "60"}</div>
                <div className="metric-label">training days</div>
              </div>
            </div>

            <div className="pune-badges">
              <span className="pune-pill">
                <Building2 size={14} color="#38bdf8" /> Corporate HQ: Pune
              </span>
              <span className="pune-pill">
                <MapPin size={14} color="#38bdf8" /> Regional IT Branch: Ahilyanagar
              </span>
            </div>

            <div className="hero-cta-row">
              <a
                href="#domains"
                className="btn btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("domains")?.scrollIntoView({ behavior: "auto" });
                }}
              >
                Explore Career Tracks <ArrowRight size={16} />
              </a>
            </div>
          </div>

          <HeroRegisterForm
            domains={domains}
            selectedDomainId={selectedDomainId}
            onDomainChange={setSelectedDomainId}
          />
        </div>
      </section>

      {/* 2. PUNE HQ + AHILYANAGAR IT COMPANY BRANCH HIGHLIGHT */}
      <section className="section" id="about-ojt">
        <div className="container">
          <div className="pune-strip" style={{ marginTop: 0, marginBottom: 48 }}>
            <div>
              <div className="eyebrow-line" style={{ marginBottom: 10 }}>
                PUNE IT COMPANY · REGIONAL BRANCH IN AHILYANAGAR
              </div>
              <h2 style={{ fontSize: "clamp(24px, 3vw, 32px)", marginBottom: 12 }}>
                Headquartered in Pune · Regional IT Branch in Ahilyanagar
              </h2>
              <p style={{ color: "#cbd5e1", margin: 0, fontSize: 15 }}>
                KairoEdge Technologies Pvt. Ltd. is an enterprise IT company headquartered in Pune
                (Pashan-Sus Road) with a full-fledged regional IT branch in{" "}
                <strong style={{ color: "#ffffff" }}>Ahilyanagar</strong>. Complete your OJT and
                internship locally in a real corporate IT environment—mentored by our Pune
                engineering team—and earn an official{" "}
                <strong style={{ color: "#38bdf8" }}>
                  Pune Corporate IT Company Certificate
                </strong>
                .
              </p>
            </div>
            <div
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(56,189,248,0.28)",
                borderRadius: 16,
                padding: 22
              }}
            >
              <div style={{ fontSize: 13, color: "#38bdf8", fontWeight: 700, marginBottom: 10 }}>
                WHY STUDENTS CHOOSE KAIROEDGE AHILYANAGAR
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: 13.5, color: "#e2e8f0" }}>
                <li style={{ marginBottom: 7 }}>✓ Corporate IT Certificate from KairoEdge Pune HQ</li>
                <li style={{ marginBottom: 7 }}>✓ Real IT Branch Environment in Ahilyanagar</li>
                <li style={{ marginBottom: 7 }}>✓ Client-Style Projects + Daily AI Tools Workflow</li>
                <li>✓ Save Pune Hostel &amp; Relocation Expenses</li>
              </ul>
            </div>
          </div>

          {/* WHAT IS OJT */}
          <div className="section-kicker">INTRODUCTION · WHAT IS OJT?</div>
          <h2 className="section-title">Experience a real IT workplace</h2>
          <p className="section-lead">
            A structured approach to learning through supervised practical work inside our IT
            company branch.
          </p>

          <div className="grid-4" style={{ marginBottom: 56 }}>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Work like a company</h3>
              <p>Small teams with clear roles: Project Lead, Full Stack Developer, Cloud Engineer, Data Analyst &amp; QA Engineer.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Mentor-led reviews</h3>
              <p>Guided and reviewed by KairoEdge Pune &amp; Ahilyanagar engineers week by week.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>AI in every step</h3>
              <p>Use AI tools daily to plan, build, test and document work — and verify what AI generates.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Proof of your work</h3>
              <p>Graduate with a real project portfolio, activity logbook, and Pune Corporate OJT Certificate.</p>
            </div>
          </div>

          {/* OBJECTIVES */}
          <div className="section-kicker">OBJECTIVES</div>
          <h2 className="section-title">What students will achieve</h2>
          <p className="section-lead">Focus on measurable, career-ready learning outcomes.</p>

          <div className="grid-3">
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Technical skills</h3>
              <p>Use modern production tools, frameworks, MySQL databases, and AWS cloud consoles.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Problem solving</h3>
              <p>Analyze software requirements, debug errors, and develop scalable solutions.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Teamwork</h3>
              <p>Collaborate effectively in engineering squads with clear deadlines and handovers.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Project execution</h3>
              <p>Plan, build, test, and document complete modules from scratch.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Professional habits</h3>
              <p>Practice punctuality, daily stand-up updates, and corporate accountability.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Career awareness</h3>
              <p>Understand IT job roles, interview readiness, and corporate expectations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE AI EDGE (DARK SECTION) */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-kicker">THE AI EDGE</div>
          <h2 className="section-title">Learn to work with AI, not just about AI</h2>
          <p className="section-lead">
            Every student learns how modern IT companies use AI tools daily while verifying output
            accurately and protecting client data.
          </p>

          <div className="grid-3">
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Prompt well</h3>
              <p>Write clear prompts to create pages, features, SQL queries, and charts.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Build faster</h3>
              <p>Generate first drafts, then understand, test, and improve them yourself.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Fix with AI</h3>
              <p>Use AI to read error messages, find bugs, and suggest clean fixes.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Document with AI</h3>
              <p>Create reports, meeting notes, and project documentation quickly.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Automate</h3>
              <p>Automate routine work such as status reports, emails, and spreadsheets.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Use AI responsibly</h3>
              <p>Check accuracy every time and protect client data privacy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TECHNOLOGY TRACKS — CHOOSE YOUR CAREER DOMAIN (5 CLEAN TRACKS) */}
      <section className="section" id="domains">
        <div className="container">
          <div className="section-kicker">TECHNOLOGY TRACKS</div>
          <h2 className="section-title">Choose your career domain</h2>
          <p className="section-lead">
            {domains.length} focused IT tracks across Full Stack, Cloud Computing with AI, and Data
            Science / Data Analysis with AI. Students from all departments can join.
          </p>

          <div className="domain-filter-row">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip ${categoryFilter === cat ? "active" : ""}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid-3">
            {visibleDomains.map((domain) => (
              <div key={domain.id} className="card-light domain-card">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span className="domain-badge">{domain.category}</span>
                    {domain.is_featured === 1 && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#0369a1", display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Sparkles size={12} /> Core Track
                      </span>
                    )}
                  </div>
                  <h3>{domain.title}</h3>
                  <p>{domain.short_desc}</p>
                  <div className="tool-pills">
                    {domain.tools.map((tool) => (
                      <span key={tool} className="tool-pill">{tool}</span>
                    ))}
                  </div>
                </div>

                <div className="domain-actions">
                  <button
                    type="button"
                    className="link-action"
                    style={{ color: "#475569" }}
                    onClick={() => setActiveDomainModal(domain)}
                  >
                    View syllabus
                  </button>
                  <button
                    type="button"
                    className="link-action"
                    onClick={() => jumpToRegister(domain.id)}
                  >
                    Select domain <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PRACTICAL EXPOSURE & FINAL PROJECT (DARK SECTION) */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-kicker">PRACTICAL EXPOSURE &amp; CAPSTONE</div>
          <h2 className="section-title">Work on real client projects</h2>
          <p className="section-lead">
            Practical training followed by mentored team project work you present at the end.
          </p>

          <div className="grid-4" style={{ marginBottom: 44 }}>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Understand requirements</h3>
              <p>Translate client needs into clear technical tasks and database schemas.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Build solutions</h3>
              <p>Apply your domain skills to assigned frontend, backend, cloud, or data modules.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Test and improve</h3>
              <p>Review quality, fix issues, and incorporate mentor feedback.</p>
            </div>
            <div className="card-dark">
              <div className="card-top-bar" />
              <h3>Present your work</h3>
              <p>Document contributions and demonstrate your live project to mentors.</p>
            </div>
          </div>

          <div className="section-kicker">FINISH WITH SOMETHING YOU CAN SHOW</div>
          <div className="grid-3" style={{ marginTop: 14 }}>
            <div className="card-dark">
              <div style={{ fontSize: 11, fontWeight: 700, color: "#38bdf8", marginBottom: 6 }}>TEAM PROJECT · FULL STACK</div>
              <h3>Full Stack Web Platform</h3>
              <p>A complete website or database-driven software built by your team.</p>
            </div>
            <div className="card-dark">
              <div style={{ fontSize: 11, fontWeight: 700, color: "#38bdf8", marginBottom: 6 }}>TEAM PROJECT · CLOUD WITH AI</div>
              <h3>AWS Cloud Deployment</h3>
              <p>A live application hosted on AWS with a custom domain name and HTTPS.</p>
            </div>
            <div className="card-dark">
              <div style={{ fontSize: 11, fontWeight: 700, color: "#38bdf8", marginBottom: 6 }}>TEAM PROJECT · DATA SCIENCE / ANALYSIS</div>
              <h3>Business Dashboard &amp; Report</h3>
              <p>A business dashboard and insight report presented to your mentors.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SKILLS BEYOND CODE (BLUE SECTION) */}
      <section className="section section-blue">
        <div className="container">
          <div className="section-kicker">IN EVERY PROGRAMME</div>
          <h2 className="section-title">Skills that go beyond code</h2>
          <p className="section-lead">
            Build teamwork, client handling, and corporate habits expected by IT employers.
          </p>

          <div className="grid-3">
            <div className="card-light">
              <h3>Teamwork</h3>
              <p>Work in small teams with clear roles, deadlines and handovers, and see how each role helps a project succeed.</p>
            </div>
            <div className="card-light">
              <h3>Client handling</h3>
              <p>Learn how a client project runs from first enquiry to delivery. Write meeting notes and practice in mock client meetings.</p>
            </div>
            <div className="card-light">
              <h3>Professional habits</h3>
              <p>Communicate clearly, meet deadlines, take feedback, and present your work with confidence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. HOW IT RUNS & ASSESSMENT */}
      <section className="section section-soft" id="training">
        <div className="container">
          <div className="section-kicker">HOW IT RUNS</div>
          <h2 className="section-title">A structured learning journey</h2>
          <p className="section-lead">
            Evaluation is based on project work, attendance, teamwork, and communication.
          </p>

          <div className="grid-4" style={{ marginBottom: 56 }}>
            <div className="card-light">
              <div className="step-num">01</div>
              <h3>Orientation</h3>
              <p>Expectations, tools setup, and team formation at our Ahilyanagar branch.</p>
            </div>
            <div className="card-light">
              <div className="step-num">02</div>
              <h3>Skill building</h3>
              <p>Guided practice and mini-projects in your chosen career track.</p>
            </div>
            <div className="card-light">
              <div className="step-num">03</div>
              <h3>Team project</h3>
              <p>Mentored build with assigned roles and client-meeting practice.</p>
            </div>
            <div className="card-light">
              <div className="step-num">04</div>
              <h3>Final review</h3>
              <p>Team presentation, mentor feedback, evaluation, and Pune HQ certification.</p>
            </div>
          </div>

          <div className="section-kicker">ASSESSMENT</div>
          <h2 className="section-title">Track progress and performance</h2>
          <p className="section-lead">Transparent assessment framework for college OJT evaluation.</p>

          <div className="grid-4">
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Attendance</h3>
              <p>Maintain daily participation and activity records.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Assignments</h3>
              <p>Review task completion and technical understanding.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Project review</h3>
              <p>Assess functionality, documentation, and presentation.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Professional conduct</h3>
              <p>Evaluate communication, teamwork, and workplace discipline.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. OJT FEE STRUCTURE (CLEAN 4 CARDS — NO APPLY NOW BUTTONS) */}
      <section className="section" id="fees">
        <div className="container">
          <div className="section-kicker">ADMISSION &amp; FEES</div>
          <h2 className="section-title">OJT Fee Structure</h2>
          <p className="section-lead">
            Individual and group admission offers | Fees per student
          </p>

          <div className="grid-4" style={{ marginBottom: 56 }}>
            {feePlans.map((plan) => (
              <div
                key={plan.id}
                className={`card-light ${plan.is_highlighted ? "highlighted" : ""}`}
                style={{ padding: "26px 24px" }}
              >
                <div className="card-top-bar" />
                <h3 style={{ marginTop: 12 }}>{plan.title}</h3>
                <div className="fee-amount">₹{plan.amount_inr.toLocaleString("en-IN")}</div>
                <div className="fee-savings" style={{ marginBottom: 0 }}>
                  {plan.savings_text}
                </div>
              </div>
            ))}
          </div>

          {/* HOW TO GET STARTED */}
          <div className="section-kicker">NEXT STEPS</div>
          <h2 className="section-title">How to get started</h2>
          <p className="section-lead">A simple onboarding process for colleges and students.</p>

          <div className="grid-4">
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>01 / Discussion</h3>
              <p>Confirm academic requirements and preferred career domains.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>02 / Registration</h3>
              <p>Submit Name, Email, Mobile, and Career Domain to reserve your seat.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>03 / Confirmation</h3>
              <p>Confirm duration, fees, mode, and academic reporting requirements.</p>
            </div>
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>04 / Commencement</h3>
              <p>Begin orientation and supervised corporate project work in Ahilyanagar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FREE CAREER CONSULTING & COMPANY CONTACT */}
      <section className="section section-soft" id="consulting">
        <div className="container">
          <div className="section-kicker">CONSULTING &amp; CONTACT</div>
          <h2 className="section-title">Career Consulting &amp; Corporate Contact</h2>
          <p className="section-lead">
            Speak directly with our Pune &amp; Ahilyanagar engineering team for guidance on
            choosing the right career domain and starting your corporate OJT internship.
          </p>

          <div className="grid-2">
            <div className="card-light">
              <div className="card-top-bar" />
              <h3>1-on-1 OJT &amp; Career Consulting</h3>
              <p style={{ marginBottom: 16 }}>
                Whether you are deciding between Full Stack Development, Cloud Computing with AI,
                or Data Science / Analysis with AI, our engineers will guide you based on your
                background and career goals.
              </p>

              <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: 14, color: "#334155" }}>
                <li style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <CheckCircle2 size={16} color="#0284c7" /> Students from all academic departments can join
                </li>
                <li style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <CheckCircle2 size={16} color="#0284c7" /> Basic computer knowledge is sufficient to start
                </li>
                <li style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <CheckCircle2 size={16} color="#0284c7" /> Offline at Ahilyanagar IT Branch, Online, or Hybrid mode
                </li>
                <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={16} color="#0284c7" /> Corporate IT Company Certificate from KairoEdge Pune HQ
                </li>
              </ul>
            </div>

            <div className="card-light">
              <div className="card-top-bar" />
              <h3>Contact KairoEdge Technologies</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14, fontSize: 14.5 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Phone size={18} color="#0284c7" />
                  <span>
                    <strong>Phone / WhatsApp:</strong>{" "}
                    <a href={`tel:+91${phoneClean}`} style={{ color: "#0284c7", fontWeight: 700 }}>
                      +91 {phone}
                    </a>
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Mail size={18} color="#0284c7" />
                  <span>
                    <strong>Email:</strong>{" "}
                    <a href={`mailto:${email}`} style={{ color: "#0284c7", fontWeight: 700 }}>
                      {email}
                    </a>
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <ExternalLink size={18} color="#0284c7" />
                  <span>
                    <strong>Website:</strong>{" "}
                    <a href={`https://${settings.website || "kairoedge.com"}`} target="_blank" rel="noreferrer" style={{ color: "#0284c7", fontWeight: 700 }}>
                      {settings.website || "kairoedge.com"}
                    </a>
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <MapPin size={18} color="#0284c7" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>
                    <strong>Pune HQ:</strong> Swami Samarth Society, F-14, Sai Chowk, Pashan
                    Sus-road, Pune 411021
                    <br />
                    <strong>IT Company Branch:</strong> Ahilyanagar, Maharashtra
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
                <a href={`tel:+91${phoneClean}`} className="btn btn-primary">
                  <Phone size={15} /> Call +91 {phone}
                </a>
                <a
                  href={`https://wa.me/91${phoneClean}?text=${encodeURIComponent(
                    "Hello KairoEdge Team, I would like free consulting regarding the OJT Internship at Ahilyanagar Branch."
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline"
                >
                  <MessageCircle size={15} color="#059669" /> WhatsApp Consulting
                </a>
              </div>
            </div>
          </div>

          <p style={{ fontSize: 12.5, color: "#64748b", marginTop: 24, marginBottom: 0 }}>
            * Completion of an OJT programme does not guarantee employment. Placement depends on the
            selection process of hiring or partner companies.
          </p>
        </div>
      </section>

      <Footer settings={settings} />

      <DomainModal
        domain={activeDomainModal}
        onClose={() => setActiveDomainModal(null)}
        onSelect={(id) => jumpToRegister(id)}
      />
    </div>
  );
}
