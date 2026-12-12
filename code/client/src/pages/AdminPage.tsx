import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Filter,
  IndianRupee,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Users
} from "lucide-react";
import { apiFetch, getAdminToken, setAdminToken } from "../lib/api";
import type { FeePlan, OjtDomain, OjtRegistration } from "../types";

type AdminTab = "registrations" | "export" | "fees";
type SortOption = "newest" | "oldest" | "name_asc" | "domain_asc";
type ExportScope = "filtered" | "all" | "selected";

interface ColumnDef {
  key: string;
  label: string;
  getValue: (r: OjtRegistration, idx: number) => string | number;
}

const EXPORT_COLUMNS: ColumnDef[] = [
  { key: "sr_no", label: "Sr No", getValue: (_r, i) => i + 1 },
  { key: "reg_code", label: "Ref ID", getValue: (r) => r.reg_code },
  { key: "full_name", label: "Full Name", getValue: (r) => r.full_name },
  { key: "email", label: "Email", getValue: (r) => r.email },
  { key: "mobile", label: "Mobile", getValue: (r) => r.mobile },
  { key: "domain_title", label: "Career Domain", getValue: (r) => r.domain_title },
  { key: "status", label: "Status", getValue: (r) => r.status },
  {
    key: "created_at",
    label: "Registered Date",
    getValue: (r) => (r.created_at ? String(r.created_at).slice(0, 10) : "")
  },
  { key: "admin_notes", label: "Admin Notes", getValue: (r) => r.admin_notes || "" }
];

export default function AdminPage() {
  const [token, setTokenState] = useState<string | null>(getAdminToken());
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("registrations");
  const [registrations, setRegistrations] = useState<OjtRegistration[]>([]);
  const [domains, setDomains] = useState<OjtDomain[]>([]);
  const [feePlans, setFeePlans] = useState<FeePlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  // Filters & Sorting
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [datePreset, setDatePreset] = useState<"all" | "today" | "7d" | "month" | "custom">("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Note editing modal/inline
  const [editingNoteRow, setEditingNoteRow] = useState<OjtRegistration | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  // Dedicated Export Center Options
  const [exportScope, setExportScope] = useState<ExportScope>("filtered");
  const [selectedCols, setSelectedCols] = useState<string[]>([
    "sr_no",
    "reg_code",
    "full_name",
    "email",
    "mobile",
    "domain_title",
    "status",
    "created_at"
  ]);
  const [pdfOrientation, setPdfOrientation] = useState<"landscape" | "portrait">("landscape");
  const [exportTitle, setExportTitle] = useState(
    "KairoEdge Technologies Pvt. Ltd. — OJT Registrations Report"
  );

  // Fee saving state
  const [savingPlanId, setSavingPlanId] = useState<number | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadData() {
    setLoading(true);
    try {
      const [regRes, domRes, feeRes] = await Promise.all([
        apiFetch<{ registrations: OjtRegistration[] }>("/api/admin/registrations", { auth: true }),
        apiFetch<{ domains: OjtDomain[] }>("/api/admin/domains", { auth: true }),
        apiFetch<{ feePlans: FeePlan[] }>("/api/admin/fee-plans", { auth: true })
      ]);
      setRegistrations(regRes.registrations || []);
      setDomains(domRes.domains || []);
      setFeePlans(feeRes.feePlans || []);
    } catch (err: any) {
      if (!getAdminToken()) {
        setTokenState(null);
      } else {
        showToast(err.message || "Failed to load admin data");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await apiFetch<{ token: string }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ username, password })
      });
      setAdminToken(res.token);
      setTokenState(res.token);
    } catch (err: any) {
      setLoginError(err.message || "Invalid credentials");
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    setAdminToken(null);
    setTokenState(null);
  }

  function applyDatePreset(preset: "all" | "today" | "7d" | "month") {
    setDatePreset(preset);
    const today = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    if (preset === "all") {
      setFromDate("");
      setToDate("");
    } else if (preset === "today") {
      const t = fmt(today);
      setFromDate(t);
      setToDate(t);
    } else if (preset === "7d") {
      const d = new Date(today);
      d.setDate(d.getDate() - 6);
      setFromDate(fmt(d));
      setToDate(fmt(today));
    } else if (preset === "month") {
      const first = new Date(today.getFullYear(), today.getMonth(), 1);
      setFromDate(fmt(first));
      setToDate(fmt(today));
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = registrations.filter((r) => {
      const matchSearch =
        !q ||
        r.full_name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.mobile.includes(q) ||
        r.reg_code.toLowerCase().includes(q);
      const matchDomain = !domainFilter || r.domain_title === domainFilter;
      const matchStatus = !statusFilter || r.status === statusFilter;
      const regDate = r.created_at ? String(r.created_at).slice(0, 10) : "";
      const matchFrom = !fromDate || (regDate && regDate >= fromDate);
      const matchTo = !toDate || (regDate && regDate <= toDate);
      return matchSearch && matchDomain && matchStatus && matchFrom && matchTo;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") return a.id - b.id;
      if (sortBy === "name_asc") return a.full_name.localeCompare(b.full_name);
      if (sortBy === "domain_asc") return a.domain_title.localeCompare(b.domain_title);
      return b.id - a.id; // newest
    });
  }, [registrations, search, domainFilter, statusFilter, fromDate, toDate, sortBy]);

  const counts = useMemo(() => {
    return {
      total: registrations.length,
      pending: registrations.filter((r) => r.status === "pending").length,
      enrolled: registrations.filter((r) => r.status === "enrolled" || r.status === "active").length,
      completed: registrations.filter((r) => r.status === "completed").length
    };
  }, [registrations]);

  function resetFilters() {
    setSearch("");
    setDomainFilter("");
    setStatusFilter("");
    setFromDate("");
    setToDate("");
    setDatePreset("all");
    setSortBy("newest");
  }

  function toggleRowSelect(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleSelectAllVisible() {
    const visibleIds = filtered.map((r) => r.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  }

  async function updateStatus(id: number, status: string) {
    try {
      await apiFetch(`/api/admin/registrations/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status })
      });
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: status as any } : r))
      );
      showToast("Status updated");
    } catch (err: any) {
      showToast(err.message);
    }
  }

  async function saveNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!editingNoteRow) return;
    try {
      await apiFetch(`/api/admin/registrations/${editingNoteRow.id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ admin_notes: noteDraft })
      });
      setRegistrations((prev) =>
        prev.map((r) => (r.id === editingNoteRow.id ? { ...r, admin_notes: noteDraft } : r))
      );
      setEditingNoteRow(null);
      showToast("Notes saved");
    } catch (err: any) {
      showToast(err.message);
    }
  }

  async function deleteRow(id: number) {
    if (!window.confirm("Delete this registration permanently?")) return;
    try {
      await apiFetch(`/api/admin/registrations/${id}`, { method: "DELETE", auth: true });
      setRegistrations((prev) => prev.filter((r) => r.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      showToast("Registration deleted");
    } catch (err: any) {
      showToast(err.message);
    }
  }

  // Export Dataset Resolution
  const exportDataset = useMemo(() => {
    if (exportScope === "all") return registrations;
    if (exportScope === "selected") {
      return registrations.filter((r) => selectedIds.includes(r.id));
    }
    return filtered;
  }, [exportScope, registrations, filtered, selectedIds]);

  const activeExportCols = useMemo(
    () => EXPORT_COLUMNS.filter((c) => selectedCols.includes(c.key)),
    [selectedCols]
  );

  function toggleCol(key: string) {
    setSelectedCols((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      }
      return [...prev, key];
    });
  }

  function handleExportExcel() {
    if (exportDataset.length === 0) {
      showToast("No records available in selected export scope");
      return;
    }
    const rows = exportDataset.map((r, idx) => {
      const obj: Record<string, string | number> = {};
      for (const col of activeExportCols) {
        obj[col.label] = col.getValue(r, idx);
      }
      return obj;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = activeExportCols.map((c) => ({
      wch:
        c.key === "sr_no"
          ? 7
          : c.key === "domain_title"
            ? 42
            : c.key === "email"
              ? 28
              : c.key === "full_name"
                ? 24
                : 18
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "OJT Registrations");
    XLSX.writeFile(wb, `kairoedge-ojt-${exportScope}-${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast(`Exported ${exportDataset.length} rows to Excel (.xlsx)`);
  }

  function handleExportCsv() {
    if (exportDataset.length === 0) {
      showToast("No records available in selected export scope");
      return;
    }
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [
      activeExportCols.map((c) => esc(c.label)).join(","),
      ...exportDataset.map((r, idx) =>
        activeExportCols.map((c) => esc(c.getValue(r, idx))).join(",")
      )
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kairoedge-ojt-${exportScope}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportDataset.length} rows to CSV (.csv)`);
  }

  function handleExportPdf() {
    if (exportDataset.length === 0) {
      showToast("No records available in selected export scope");
      return;
    }
    const doc = new jsPDF({ orientation: pdfOrientation, unit: "pt", format: "a4" });
    doc.setFontSize(14);
    doc.setTextColor(7, 21, 34);
    doc.text(exportTitle || "KairoEdge OJT Registrations Report", 36, 38);

    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const filterSummary =
      exportScope === "all"
        ? "Scope: All Registrations"
        : exportScope === "selected"
          ? `Scope: ${exportDataset.length} Selected Rows`
          : [
              "Scope: Filtered",
              domainFilter ? `Domain: ${domainFilter}` : "All Domains",
              statusFilter ? `Status: ${statusFilter}` : "All Statuses",
              fromDate || toDate ? `Date: ${fromDate || "..."} to ${toDate || "..."}` : "All Dates"
            ].join(" · ");

    doc.text(
      `Pune HQ & Ahilyanagar IT Branch  |  Generated: ${new Date().toLocaleDateString("en-IN")}  |  Records: ${exportDataset.length}  |  ${filterSummary}`,
      36,
      54
    );

    autoTable(doc, {
      startY: 68,
      head: [activeExportCols.map((c) => c.label)],
      body: exportDataset.map((r, idx) =>
        activeExportCols.map((c) => String(c.getValue(r, idx)))
      ),
      styles: { fontSize: 8.5, cellPadding: 5.5 },
      headStyles: { fillColor: [2, 132, 199], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    doc.save(`kairoedge-ojt-${exportScope}-${new Date().toISOString().slice(0, 10)}.pdf`);
    showToast(`Exported ${exportDataset.length} rows to PDF`);
  }

  async function saveFeePlan(plan: FeePlan) {
    setSavingPlanId(plan.id);
    try {
      await apiFetch(`/api/admin/fee-plans/${plan.id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          title: plan.title,
          badge_text: plan.badge_text,
          amount_inr: Number(plan.amount_inr),
          savings_text: plan.savings_text,
          is_highlighted: plan.is_highlighted ? 1 : 0,
          is_active: plan.is_active ? 1 : 0
        })
      });
      showToast(`Saved "${plan.title}" (₹${Number(plan.amount_inr).toLocaleString("en-IN")})`);
    } catch (err: any) {
      showToast(err.message || "Failed to update fee plan");
    } finally {
      setSavingPlanId(null);
    }
  }

  const domainOptions = Array.from(
    new Set([
      ...domains.map((d) => d.title),
      ...registrations.map((r) => r.domain_title).filter(Boolean)
    ])
  );

  if (!token) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(145deg, #071522 0%, #0d2a42 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20
        }}
      >
        <div className="register-card" style={{ maxWidth: 400, width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <img src="/kairoedge-logo-badge.jpg" alt="KairoEdge" style={{ height: 44, width: 44, borderRadius: "50%", objectFit: "cover" }} />
            <div>
              <div className="step-kicker" style={{ marginBottom: 0 }}>KAIROEDGE ADMIN</div>
              <h2 style={{ fontSize: 21 }}>OJT Portal Login</h2>
            </div>
          </div>

          {loginError && <div className="form-error">{loginError}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loggingIn}>
              <ShieldCheck size={16} /> {loggingIn ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div style={{ marginTop: 16, textAlign: "center", fontSize: 13 }}>
            <Link to="/" style={{ color: "#0284c7", fontWeight: 600 }}>← Back to OJT Website</Link>
          </div>
        </div>
      </div>
    );
  }

  const hasFilters = Boolean(search || domainFilter || statusFilter || fromDate || toDate || sortBy !== "newest");

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9" }}>
      {/* TOPBAR */}
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/kairoedge-logo-badge.jpg" alt="KairoEdge" style={{ height: 38, width: 38, borderRadius: "50%", background: "#fff", objectFit: "cover" }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>KairoEdge OJT Admin</div>
              <div style={{ fontSize: 11, color: "#38bdf8" }}>Pune HQ · Ahilyanagar Branch</div>
            </div>
          </div>

          <div className="admin-topbar-actions">
            {toast && (
              <span style={{ background: "#059669", color: "#fff", padding: "5px 12px", borderRadius: 999, fontSize: 12.5, fontWeight: 600 }}>
                {toast}
              </span>
            )}
            <Link to="/" className="btn btn-ghost-dark" style={{ padding: "8px 12px", fontSize: 13 }}>
              <ExternalLink size={14} /> Public Site
            </Link>
            <button type="button" className="btn btn-ghost-dark" style={{ padding: "8px 12px", fontSize: 13 }} onClick={loadData} disabled={loading}>
              <RefreshCw size={14} /> {loading ? "Syncing..." : "Refresh"}
            </button>
            <button type="button" className="btn btn-ghost-dark" style={{ padding: "8px 12px", fontSize: 13, color: "#fca5a5" }} onClick={handleLogout}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 24, paddingBottom: 44 }}>
        {/* KPI SUMMARY */}
        <div className="grid-4" style={{ marginBottom: 20 }}>
          <button
            type="button"
            className="admin-card"
            style={{ marginBottom: 0, textAlign: "left", cursor: "pointer", borderColor: statusFilter === "" ? "#0284c7" : undefined }}
            onClick={() => { setStatusFilter(""); setTab("registrations"); }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#64748b" }}>TOTAL REGISTRATIONS</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#071522" }}>{counts.total}</div>
          </button>
          <button
            type="button"
            className="admin-card"
            style={{ marginBottom: 0, textAlign: "left", cursor: "pointer", borderColor: statusFilter === "pending" ? "#d97706" : undefined }}
            onClick={() => { setStatusFilter("pending"); setTab("registrations"); }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#64748b" }}>PENDING REVIEW</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#d97706" }}>{counts.pending}</div>
          </button>
          <button
            type="button"
            className="admin-card"
            style={{ marginBottom: 0, textAlign: "left", cursor: "pointer", borderColor: statusFilter === "enrolled" ? "#0284c7" : undefined }}
            onClick={() => { setStatusFilter("enrolled"); setTab("registrations"); }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#64748b" }}>ENROLLED</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#0284c7" }}>{counts.enrolled}</div>
          </button>
          <button
            type="button"
            className="admin-card"
            style={{ marginBottom: 0, textAlign: "left", cursor: "pointer", borderColor: statusFilter === "completed" ? "#059669" : undefined }}
            onClick={() => { setStatusFilter("completed"); setTab("registrations"); }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#64748b" }}>COMPLETED</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#059669" }}>{counts.completed}</div>
          </button>
        </div>

        {/* NAVIGATION TABS */}
        <div className="admin-tabs">
          <button
            type="button"
            className={`admin-tab-btn ${tab === "registrations" ? "active" : ""}`}
            onClick={() => setTab("registrations")}
          >
            <Users size={16} /> Registrations &amp; Filters ({filtered.length})
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${tab === "export" ? "active" : ""}`}
            onClick={() => setTab("export")}
          >
            <Download size={16} /> Data Export Center
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${tab === "fees" ? "active" : ""}`}
            onClick={() => setTab("fees")}
          >
            <IndianRupee size={16} /> OJT Fee Structure
          </button>
        </div>

        {/* TAB 1: REGISTRATIONS & FILTERS */}
        {tab === "registrations" && (
          <div className="admin-card">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
                  <Filter size={17} color="#0284c7" /> Filter &amp; Manage Registrations
                </h2>
                <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 2 }}>
                  Showing <strong>{filtered.length}</strong> of <strong>{registrations.length}</strong> records
                  {selectedIds.length > 0 && ` · ${selectedIds.length} selected`}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setTab("export")}
              >
                <Download size={15} /> Go to Export Center ({filtered.length})
              </button>
            </div>

            {/* QUICK DATE PRESETS */}
            <div className="date-presets">
              <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>Quick Date:</span>
              <button type="button" className={`preset-pill ${datePreset === "all" ? "active" : ""}`} onClick={() => applyDatePreset("all")}>All Time</button>
              <button type="button" className={`preset-pill ${datePreset === "today" ? "active" : ""}`} onClick={() => applyDatePreset("today")}>Today</button>
              <button type="button" className={`preset-pill ${datePreset === "7d" ? "active" : ""}`} onClick={() => applyDatePreset("7d")}>Last 7 Days</button>
              <button type="button" className={`preset-pill ${datePreset === "month" ? "active" : ""}`} onClick={() => applyDatePreset("month")}>This Month</button>
            </div>

            {/* FILTER INPUTS */}
            <div className="admin-filters-grid">
              <input
                className="form-control"
                placeholder="Search name, email, mobile, Ref ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select className="form-control" value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)}>
                <option value="">All Career Domains</option>
                {domainOptions.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <select className="form-control" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="pending">pending</option>
                <option value="contacted">contacted</option>
                <option value="enrolled">enrolled</option>
                <option value="active">active</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>
              <input
                type="date"
                className="form-control"
                title="From Date"
                value={fromDate}
                onChange={(e) => { setFromDate(e.target.value); setDatePreset("custom"); }}
              />
              <input
                type="date"
                className="form-control"
                title="To Date"
                value={toDate}
                onChange={(e) => { setToDate(e.target.value); setDatePreset("custom"); }}
              />
              <select className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} title="Sort Order">
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name_asc">Name (A–Z)</option>
                <option value="domain_asc">Domain (A–Z)</option>
              </select>
              <button
                type="button"
                className="btn btn-outline"
                onClick={resetFilters}
                disabled={!hasFilters}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            {/* DATA TABLE */}
            <div style={{ overflowX: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 34 }}>
                      <input
                        type="checkbox"
                        checked={filtered.length > 0 && filtered.every((r) => selectedIds.includes(r.id))}
                        onChange={toggleSelectAllVisible}
                        aria-label="Select All Visible"
                      />
                    </th>
                    <th>#</th>
                    <th>Ref ID</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Career Domain</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, idx) => (
                    <tr key={r.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(r.id)}
                          onChange={() => toggleRowSelect(r.id)}
                          aria-label={`Select ${r.full_name}`}
                        />
                      </td>
                      <td>{idx + 1}</td>
                      <td><strong>{r.reg_code}</strong></td>
                      <td><strong>{r.full_name}</strong></td>
                      <td>{r.email}</td>
                      <td>{r.mobile}</td>
                      <td>{r.domain_title}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {r.created_at ? String(r.created_at).slice(0, 10) : "-"}
                      </td>
                      <td>
                        <select
                          className="form-control"
                          style={{ padding: "5px 8px", fontSize: 12.5, minWidth: 112 }}
                          value={r.status}
                          onChange={(e) => updateStatus(r.id, e.target.value)}
                        >
                          <option value="pending">pending</option>
                          <option value="contacted">contacted</option>
                          <option value="enrolled">enrolled</option>
                          <option value="active">active</option>
                          <option value="completed">completed</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "5px 10px", fontSize: 12 }}
                          onClick={() => {
                            setEditingNoteRow(r);
                            setNoteDraft(r.admin_notes || "");
                          }}
                        >
                          {r.admin_notes ? "Edit Note" : "+ Note"}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "6px 9px", color: "#dc2626" }}
                          onClick={() => deleteRow(r.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={11} style={{ textAlign: "center", padding: 30, color: "#64748b" }}>
                        No registrations match the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: DEDICATED DATA EXPORT CENTER */}
        {tab === "export" && (
          <div className="admin-card">
            <div className="step-kicker">DATA EXPORT CENTER</div>
            <h2 style={{ fontSize: 20, marginBottom: 4 }}>Choose Data, Columns &amp; Export Format</h2>
            <p style={{ fontSize: 13.5, color: "#64748b", marginTop: 0, marginBottom: 22 }}>
              Customize exactly which student records and columns you want to export to Excel, CSV, or PDF.
            </p>

            {/* STEP 1: DATA SCOPE */}
            <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>
              1. Choose Which Data to Export
            </div>
            <div className="export-scope-grid">
              <button
                type="button"
                className={`scope-card ${exportScope === "filtered" ? "active" : ""}`}
                onClick={() => setExportScope("filtered")}
              >
                <div style={{ fontWeight: 800, color: "#071522", fontSize: 14 }}>
                  Current Filtered Data
                </div>
                <div style={{ fontSize: 12.5, color: "#475569", marginTop: 4 }}>
                  Exports <strong>{filtered.length}</strong> records matching your active filters
                </div>
              </button>

              <button
                type="button"
                className={`scope-card ${exportScope === "all" ? "active" : ""}`}
                onClick={() => setExportScope("all")}
              >
                <div style={{ fontWeight: 800, color: "#071522", fontSize: 14 }}>
                  All Registrations
                </div>
                <div style={{ fontSize: 12.5, color: "#475569", marginTop: 4 }}>
                  Exports all <strong>{registrations.length}</strong> records from MySQL
                </div>
              </button>

              <button
                type="button"
                disabled={selectedIds.length === 0}
                className={`scope-card ${exportScope === "selected" ? "active" : ""} ${selectedIds.length === 0 ? "disabled" : ""}`}
                onClick={() => selectedIds.length > 0 && setExportScope("selected")}
              >
                <div style={{ fontWeight: 800, color: "#071522", fontSize: 14 }}>
                  Selected Rows Only
                </div>
                <div style={{ fontSize: 12.5, color: "#475569", marginTop: 4 }}>
                  {selectedIds.length > 0
                    ? `Exports ${selectedIds.length} checked students`
                    : "Check rows in Registrations tab first"}
                </div>
              </button>
            </div>

            {/* QUICK EXPORT FILTER OVERRIDE */}
            {exportScope === "filtered" && (
              <div className="form-row-2" style={{ marginBottom: 20, maxWidth: 640 }}>
                <div>
                  <label className="form-label">Filter by Domain</label>
                  <select className="form-control" value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)}>
                    <option value="">All Career Domains</option>
                    {domainOptions.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Filter by Status</label>
                  <select className="form-control" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All Statuses</option>
                    <option value="pending">pending</option>
                    <option value="contacted">contacted</option>
                    <option value="enrolled">enrolled</option>
                    <option value="active">active</option>
                    <option value="completed">completed</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 2: COLUMNS SELECTION */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                2. Choose Columns to Include ({activeExportCols.length} selected)
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="preset-pill"
                  onClick={() => setSelectedCols(EXPORT_COLUMNS.map((c) => c.key))}
                >
                  Select All
                </button>
                <button
                  type="button"
                  className="preset-pill"
                  onClick={() => setSelectedCols(["sr_no", "full_name", "mobile", "email", "domain_title"])}
                >
                  Contact List Only
                </button>
              </div>
            </div>

            <div className="col-toggle-grid">
              {EXPORT_COLUMNS.map((col) => {
                const isOn = selectedCols.includes(col.key);
                return (
                  <button
                    key={col.key}
                    type="button"
                    className={`col-chip ${isOn ? "active" : ""}`}
                    onClick={() => toggleCol(col.key)}
                  >
                    {isOn && <Check size={14} />}
                    {col.label}
                  </button>
                );
              })}
            </div>

            {/* STEP 3: FORMAT & REPORT OPTIONS */}
            <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 10 }}>
              3. Report Layout &amp; Download Format
            </div>
            <div className="form-row-2" style={{ marginBottom: 20 }}>
              <div>
                <label className="form-label">PDF Report Heading</label>
                <input
                  className="form-control"
                  value={exportTitle}
                  onChange={(e) => setExportTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">PDF Orientation</label>
                <select
                  className="form-control"
                  value={pdfOrientation}
                  onChange={(e) => setPdfOrientation(e.target.value as any)}
                >
                  <option value="landscape">Landscape (Best for 6+ columns)</option>
                  <option value="portrait">Portrait (Best for Contact List)</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ borderColor: "#059669", color: "#065f46" }}
                onClick={handleExportExcel}
              >
                <FileSpreadsheet size={16} /> Export Excel (.xlsx)
              </button>
              <button type="button" className="btn btn-outline" onClick={handleExportCsv}>
                <Download size={16} /> Export CSV (.csv)
              </button>
              <button type="button" className="btn btn-primary" onClick={handleExportPdf}>
                <FileText size={16} /> Export PDF (.pdf)
              </button>
            </div>

            {/* LIVE EXPORT PREVIEW */}
            <div style={{ fontSize: 13, fontWeight: 700, color: "#475569", marginBottom: 8 }}>
              Export Preview (first {Math.min(5, exportDataset.length)} of {exportDataset.length} rows)
            </div>
            <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 12 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    {activeExportCols.map((c) => (
                      <th key={c.key}>{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {exportDataset.slice(0, 5).map((r, idx) => (
                    <tr key={r.id}>
                      {activeExportCols.map((c) => (
                        <td key={c.key}>{c.getValue(r, idx)}</td>
                      ))}
                    </tr>
                  ))}
                  {exportDataset.length === 0 && (
                    <tr>
                      <td colSpan={activeExportCols.length} style={{ textAlign: "center", padding: 20, color: "#64748b" }}>
                        No rows in selected scope.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: FEE STRUCTURE MANAGER */}
        {tab === "fees" && (
          <div>
            <div className="admin-card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, marginBottom: 4 }}>Manage OJT Fee Structure</h2>
              <p style={{ fontSize: 13.5, color: "#64748b", margin: 0 }}>
                Updates saved here immediately reflect on the public website&apos;s OJT Fee Structure section.
              </p>
            </div>

            <div className="grid-2">
              {feePlans.map((plan) => (
                <div key={plan.id} className="admin-card" style={{ marginBottom: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <h3 style={{ fontSize: 17 }}>{plan.title}</h3>
                    <span className="domain-badge" style={{ marginBottom: 0 }}>
                      ₹{Number(plan.amount_inr).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Plan Title</label>
                      <input
                        className="form-control"
                        value={plan.title}
                        onChange={(e) =>
                          setFeePlans((prev) =>
                            prev.map((p) => (p.id === plan.id ? { ...p, title: e.target.value } : p))
                          )
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Fee Amount (₹ INR)</label>
                      <input
                        type="number"
                        min={0}
                        className="form-control"
                        value={plan.amount_inr}
                        onChange={(e) =>
                          setFeePlans((prev) =>
                            prev.map((p) =>
                              p.id === plan.id ? { ...p, amount_inr: Number(e.target.value) } : p
                            )
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Subtitle / Savings Label</label>
                    <input
                      className="form-control"
                      value={plan.savings_text}
                      onChange={(e) =>
                        setFeePlans((prev) =>
                          prev.map((p) =>
                            p.id === plan.id ? { ...p, savings_text: e.target.value } : p
                          )
                        )
                      }
                    />
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginBottom: 16, fontSize: 13.5, fontWeight: 600 }}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 7, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(plan.is_highlighted)}
                        onChange={(e) =>
                          setFeePlans((prev) =>
                            prev.map((p) =>
                              p.id === plan.id ? { ...p, is_highlighted: e.target.checked ? 1 : 0 } : p
                            )
                          )
                        }
                      />
                      Highlight Card Border
                    </label>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 7, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(plan.is_active)}
                        onChange={(e) =>
                          setFeePlans((prev) =>
                            prev.map((p) =>
                              p.id === plan.id ? { ...p, is_active: e.target.checked ? 1 : 0 } : p
                            )
                          )
                        }
                      />
                      Visible on Website
                    </label>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={savingPlanId === plan.id}
                    onClick={() => saveFeePlan(plan)}
                  >
                    <Save size={15} />
                    {savingPlanId === plan.id ? "Saving..." : "Save Fee Plan"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* NOTE MODAL */}
      {editingNoteRow && (
        <div className="modal-backdrop" onClick={() => setEditingNoteRow(null)}>
          <div className="modal-panel" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 4 }}>Admin Notes — {editingNoteRow.full_name}</h3>
            <p style={{ fontSize: 12.5, color: "#64748b", marginTop: 0, marginBottom: 14 }}>
              {editingNoteRow.reg_code} · {editingNoteRow.domain_title}
            </p>
            <form onSubmit={saveNotes}>
              <div className="form-group">
                <textarea
                  rows={4}
                  className="form-control"
                  placeholder="Call follow-up, counseling remarks, fee notes..."
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditingNoteRow(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <CheckCircle2 size={15} /> Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
