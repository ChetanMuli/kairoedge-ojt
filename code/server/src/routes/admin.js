import express from "express";
import pool from "../db.js";
import { createAuthToken, requireAdmin } from "../middleware/auth.js";
import { verifyPassword } from "../setup.js";

const router = express.Router();

function parseJsonSafe(val, fallback = []) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

// POST /api/admin/login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }
    const [rows] = await pool.query(
      "SELECT id, username, password_hash, full_name, email, role, is_active FROM admins WHERE username = ? LIMIT 1",
      [String(username).trim()]
    );
    if (rows.length === 0 || !rows[0].is_active || !verifyPassword(String(password), rows[0].password_hash)) {
      return res.status(401).json({ error: "Invalid admin credentials." });
    }

    const admin = rows[0];
    await pool.query("UPDATE admins SET last_login_at = NOW() WHERE id = ?", [admin.id]);
    const token = createAuthToken({
      id: admin.id,
      username: admin.username,
      role: admin.role,
      full_name: admin.full_name
    });

    res.json({
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({ error: "Login failed." });
  }
});

// All routes below require authenticated admin
router.use(requireAdmin);

router.get("/me", (req, res) => {
  res.json({ admin: req.admin });
});

// GET /api/admin/dashboard
router.get("/dashboard", async (_req, res) => {
  try {
    const [[totals]] = await pool.query(`
      SELECT
        COUNT(*) AS totalRegistrations,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingCount,
        SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) AS contactedCount,
        SUM(CASE WHEN status IN ('enrolled','active') THEN 1 ELSE 0 END) AS activeEnrolledCount,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completedCount,
        COALESCE(SUM(CASE WHEN status != 'cancelled' THEN fee_payable ELSE 0 END), 0) AS totalFeeExpected,
        COALESCE(SUM(fee_paid), 0) AS totalFeeCollected
      FROM ojt_registrations
    `);

    const [[misc]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM ojt_domains WHERE is_active = 1) AS activeDomains,
        (SELECT COUNT(*) FROM ojt_batches WHERE status IN ('upcoming','ongoing')) AS activeBatches,
        (SELECT COUNT(*) FROM ojt_certificates WHERE status = 'valid') AS certificatesIssued,
        (SELECT COUNT(*) FROM college_partnerships WHERE status = 'new') AS newCollegeInquiries,
        (SELECT COUNT(*) FROM colleges WHERE is_active = 1) AS totalColleges
    `);

    const [byDomain] = await pool.query(`
      SELECT domain_title AS label, COUNT(*) AS count
      FROM ojt_registrations
      GROUP BY domain_title
      ORDER BY count DESC
      LIMIT 8
    `);

    const [byMode] = await pool.query(`
      SELECT preferred_mode AS label, COUNT(*) AS count
      FROM ojt_registrations
      GROUP BY preferred_mode
      ORDER BY count DESC
    `);

    const [byDistrict] = await pool.query(`
      SELECT district AS label, COUNT(*) AS count
      FROM ojt_registrations
      GROUP BY district
      ORDER BY count DESC
      LIMIT 8
    `);

    const [recentRegistrations] = await pool.query(`
      SELECT id, reg_code, full_name, mobile, domain_title, college_name, district, preferred_mode, admission_tier, status, payment_status, created_at
      FROM ojt_registrations
      ORDER BY created_at DESC
      LIMIT 8
    `);

    res.json({
      totals: { ...totals, ...misc },
      byDomain,
      byMode,
      byDistrict,
      recentRegistrations
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ error: "Failed to load dashboard stats." });
  }
});

// ================= REGISTRATIONS =================
router.get("/registrations", async (req, res) => {
  try {
    const { search = "", status = "", domain_id = "", mode = "", district = "", payment_status = "", from_date = "", to_date = "" } = req.query;
    const where = [];
    const params = [];

    if (search) {
      where.push("(r.full_name LIKE ? OR r.reg_code LIKE ? OR r.mobile LIKE ? OR r.email LIKE ? OR r.domain_title LIKE ?)");
      const q = `%${String(search).trim()}%`;
      params.push(q, q, q, q, q);
    }
    if (status) {
      where.push("r.status = ?");
      params.push(status);
    }
    if (domain_id) {
      where.push("r.domain_id = ?");
      params.push(Number(domain_id));
    }
    if (mode) {
      where.push("r.preferred_mode = ?");
      params.push(mode);
    }
    if (district) {
      where.push("r.district = ?");
      params.push(district);
    }
    if (payment_status) {
      where.push("r.payment_status = ?");
      params.push(payment_status);
    }
    if (from_date) {
      where.push("DATE(r.created_at) >= ?");
      params.push(String(from_date));
    }
    if (to_date) {
      where.push("DATE(r.created_at) <= ?");
      params.push(String(to_date));
    }

    const sql = `
      SELECT r.*, b.batch_code, b.title AS batch_title
      FROM ojt_registrations r
      LEFT JOIN ojt_batches b ON r.batch_id = b.id
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY r.created_at DESC
    `;
    const [rows] = await pool.query(sql, params);
    res.json({ registrations: rows });
  } catch (err) {
    console.error("Get registrations error:", err);
    res.status(500).json({ error: "Failed to fetch registrations." });
  }
});

router.get("/registrations/export.csv", async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.reg_code, r.full_name, r.mobile, r.email, r.domain_title, r.college_name, r.district,
             r.degree, r.branch, r.academic_year, r.roll_or_prn, r.ojt_hours_required, r.preferred_mode,
             r.admission_tier, r.group_code, b.batch_code, r.status, r.payment_status, r.fee_payable, r.fee_paid, r.created_at
      FROM ojt_registrations r
      LEFT JOIN ojt_batches b ON r.batch_id = b.id
      ORDER BY r.created_at DESC
    `);

    const headers = [
      "Reg Code", "Full Name", "Mobile", "Email", "Domain", "College", "District",
      "Degree", "Branch", "Year", "PRN/Roll", "OJT Hours", "Mode", "Fee Tier",
      "Group Code", "Batch", "Status", "Payment Status", "Fee Payable", "Fee Paid", "Registered At"
    ];

    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [
      headers.map(esc).join(","),
      ...rows.map((r) =>
        [
          r.reg_code, r.full_name, r.mobile, r.email, r.domain_title, r.college_name, r.district,
          r.degree, r.branch, r.academic_year, r.roll_or_prn, r.ojt_hours_required, r.preferred_mode,
          r.admission_tier, r.group_code, r.batch_code, r.status, r.payment_status, r.fee_payable, r.fee_paid,
          r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : ""
        ]
          .map(esc)
          .join(",")
      )
    ];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=kairoedge-ojt-registrations.csv");
    res.send("\uFEFF" + lines.join("\n"));
  } catch (err) {
    console.error("CSV export error:", err);
    res.status(500).json({ error: "Failed to export CSV." });
  }
});

router.patch("/registrations/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, payment_status, fee_payable, fee_paid, batch_id, group_code, admin_notes } = req.body || {};
    await pool.query(
      `UPDATE ojt_registrations
       SET status = COALESCE(?, status),
           payment_status = COALESCE(?, payment_status),
           fee_payable = COALESCE(?, fee_payable),
           fee_paid = COALESCE(?, fee_paid),
           batch_id = ?,
           group_code = COALESCE(?, group_code),
           admin_notes = COALESCE(?, admin_notes)
       WHERE id = ?`,
      [
        status || null,
        payment_status || null,
        fee_payable !== undefined ? Number(fee_payable) : null,
        fee_paid !== undefined ? Number(fee_paid) : null,
        batch_id === "" || batch_id === null || batch_id === undefined ? null : Number(batch_id),
        group_code !== undefined ? group_code : null,
        admin_notes !== undefined ? admin_notes : null,
        id
      ]
    );
    const [updated] = await pool.query(
      `SELECT r.*, b.batch_code, b.title AS batch_title
       FROM ojt_registrations r LEFT JOIN ojt_batches b ON r.batch_id = b.id WHERE r.id = ?`,
      [id]
    );
    res.json({ registration: updated[0] });
  } catch (err) {
    console.error("Update registration error:", err);
    res.status(500).json({ error: "Failed to update registration." });
  }
});

router.delete("/registrations/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM ojt_registrations WHERE id = ?", [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete registration." });
  }
});

// ================= DOMAINS =================
router.get("/domains", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM ojt_domains ORDER BY sort_order ASC, id ASC");
    res.json({
      domains: rows.map((d) => ({
        ...d,
        syllabus: parseJsonSafe(d.syllabus_json, []),
        tools: parseJsonSafe(d.tools_json, [])
      }))
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to load domains." });
  }
});

router.post("/domains", async (req, res) => {
  try {
    const {
      title,
      subtitle = "",
      category = "Full Stack",
      short_desc,
      syllabus = [],
      tools = [],
      final_project = "",
      duration_hours = 120,
      daily_hours = "2 Hours Daily",
      training_days = 60,
      is_featured = 0,
      is_active = 1,
      sort_order = 10
    } = req.body || {};

    if (!title || !short_desc) {
      return res.status(400).json({ error: "Domain title and description are required." });
    }

    const slug = `${title}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 80) + "-" + Math.floor(100 + Math.random() * 900);

    const [result] = await pool.query(
      `INSERT INTO ojt_domains
        (slug, title, subtitle, category, short_desc, syllabus_json, tools_json, final_project, duration_hours, daily_hours, training_days, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        title.trim(),
        subtitle.trim(),
        category,
        short_desc.trim(),
        JSON.stringify(Array.isArray(syllabus) ? syllabus : []),
        JSON.stringify(Array.isArray(tools) ? tools : []),
        final_project.trim() || "Real-style mentored capstone project.",
        Number(duration_hours || 120),
        daily_hours,
        Number(training_days || 60),
        is_featured ? 1 : 0,
        is_active ? 1 : 0,
        Number(sort_order || 10)
      ]
    );
    const [created] = await pool.query("SELECT * FROM ojt_domains WHERE id = ?", [result.insertId]);
    res.status(201).json({ domain: created[0] });
  } catch (err) {
    console.error("Create domain error:", err);
    res.status(500).json({ error: "Failed to create domain." });
  }
});

router.patch("/domains/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    await pool.query(
      `UPDATE ojt_domains
       SET title = COALESCE(?, title),
           subtitle = COALESCE(?, subtitle),
           category = COALESCE(?, category),
           short_desc = COALESCE(?, short_desc),
           syllabus_json = COALESCE(?, syllabus_json),
           tools_json = COALESCE(?, tools_json),
           final_project = COALESCE(?, final_project),
           duration_hours = COALESCE(?, duration_hours),
           daily_hours = COALESCE(?, daily_hours),
           training_days = COALESCE(?, training_days),
           is_featured = COALESCE(?, is_featured),
           is_active = COALESCE(?, is_active),
           sort_order = COALESCE(?, sort_order)
       WHERE id = ?`,
      [
        b.title ?? null,
        b.subtitle ?? null,
        b.category ?? null,
        b.short_desc ?? null,
        b.syllabus ? JSON.stringify(b.syllabus) : null,
        b.tools ? JSON.stringify(b.tools) : null,
        b.final_project ?? null,
        b.duration_hours !== undefined ? Number(b.duration_hours) : null,
        b.daily_hours ?? null,
        b.training_days !== undefined ? Number(b.training_days) : null,
        b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : null,
        b.is_active !== undefined ? (b.is_active ? 1 : 0) : null,
        b.sort_order !== undefined ? Number(b.sort_order) : null,
        id
      ]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update domain." });
  }
});

router.delete("/domains/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM ojt_domains WHERE id = ?", [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete domain." });
  }
});

// ================= FEE PLANS =================
router.get("/fee-plans", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM ojt_fee_plans ORDER BY sort_order ASC, id ASC");
    res.json({
      feePlans: rows.map((f) => ({ ...f, features: parseJsonSafe(f.features_json, []) }))
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to load fee plans." });
  }
});

router.patch("/fee-plans/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    await pool.query(
      `UPDATE ojt_fee_plans
       SET title = COALESCE(?, title),
           badge_text = COALESCE(?, badge_text),
           amount_inr = COALESCE(?, amount_inr),
           regular_amount_inr = COALESCE(?, regular_amount_inr),
           savings_text = COALESCE(?, savings_text),
           description = COALESCE(?, description),
           is_highlighted = COALESCE(?, is_highlighted),
           is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        b.title ?? null,
        b.badge_text ?? null,
        b.amount_inr !== undefined ? Number(b.amount_inr) : null,
        b.regular_amount_inr !== undefined ? Number(b.regular_amount_inr) : null,
        b.savings_text ?? null,
        b.description ?? null,
        b.is_highlighted !== undefined ? (b.is_highlighted ? 1 : 0) : null,
        b.is_active !== undefined ? (b.is_active ? 1 : 0) : null,
        id
      ]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update fee plan." });
  }
});

// ================= BATCHES =================
router.get("/batches", async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT b.*, COUNT(r.id) AS enrolled_count
      FROM ojt_batches b
      LEFT JOIN ojt_registrations r ON r.batch_id = b.id AND r.status IN ('enrolled','active','completed')
      GROUP BY b.id
      ORDER BY b.start_date DESC, b.id DESC
    `);
    res.json({ batches: rows });
  } catch (err) {
    res.status(500).json({ error: "Failed to load batches." });
  }
});

router.post("/batches", async (req, res) => {
  try {
    const { batch_code, title, mode = "Hybrid (Pune + Online)", start_date = null, end_date = null, timing = "10:00 AM - 12:00 PM", mentor_name = "KairoEdge Engineering Team", max_seats = 30, status = "upcoming" } = req.body || {};
    if (!batch_code || !title) return res.status(400).json({ error: "Batch code and title are required." });
    await pool.query(
      `INSERT INTO ojt_batches (batch_code, title, mode, start_date, end_date, timing, mentor_name, max_seats, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [batch_code.trim(), title.trim(), mode, start_date || null, end_date || null, timing, mentor_name, Number(max_seats || 30), status]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.code === "ER_DUP_ENTRY" ? "Batch code already exists." : "Failed to create batch." });
  }
});

router.patch("/batches/:id", async (req, res) => {
  try {
    const b = req.body || {};
    await pool.query(
      `UPDATE ojt_batches SET title = COALESCE(?, title), mode = COALESCE(?, mode), timing = COALESCE(?, timing), mentor_name = COALESCE(?, mentor_name), max_seats = COALESCE(?, max_seats), status = COALESCE(?, status) WHERE id = ?`,
      [b.title ?? null, b.mode ?? null, b.timing ?? null, b.mentor_name ?? null, b.max_seats !== undefined ? Number(b.max_seats) : null, b.status ?? null, Number(req.params.id)]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update batch." });
  }
});

router.delete("/batches/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM ojt_batches WHERE id = ?", [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete batch." });
  }
});

// ================= COLLEGES & PARTNERSHIPS =================
router.get("/colleges", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM colleges ORDER BY sort_order ASC, name ASC");
    res.json({ colleges: rows });
  } catch (err) {
    res.status(500).json({ error: "Failed to load colleges." });
  }
});

router.post("/colleges", async (req, res) => {
  try {
    const { name, code = "", district = "Pune", city = "Pune", tpo_name = "", tpo_phone = "", is_partner_mou = 0 } = req.body || {};
    if (!name) return res.status(400).json({ error: "College name is required." });
    await pool.query(
      "INSERT INTO colleges (name, code, district, city, tpo_name, tpo_phone, is_partner_mou) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [name.trim(), code.trim() || null, district, city, tpo_name || null, tpo_phone || null, is_partner_mou ? 1 : 0]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to add college." });
  }
});

router.patch("/colleges/:id", async (req, res) => {
  try {
    const b = req.body || {};
    await pool.query(
      "UPDATE colleges SET is_partner_mou = COALESCE(?, is_partner_mou), is_active = COALESCE(?, is_active) WHERE id = ?",
      [b.is_partner_mou !== undefined ? (b.is_partner_mou ? 1 : 0) : null, b.is_active !== undefined ? (b.is_active ? 1 : 0) : null, Number(req.params.id)]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update college." });
  }
});

router.get("/college-inquiries", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM college_partnerships ORDER BY created_at DESC");
    res.json({ inquiries: rows });
  } catch (err) {
    res.status(500).json({ error: "Failed to load college inquiries." });
  }
});

router.patch("/college-inquiries/:id", async (req, res) => {
  try {
    const { status, admin_notes } = req.body || {};
    await pool.query(
      "UPDATE college_partnerships SET status = COALESCE(?, status), admin_notes = COALESCE(?, admin_notes) WHERE id = ?",
      [status || null, admin_notes ?? null, Number(req.params.id)]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update inquiry." });
  }
});

// ================= CERTIFICATES =================
router.get("/certificates", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM ojt_certificates ORDER BY created_at DESC");
    res.json({ certificates: rows });
  } catch (err) {
    res.status(500).json({ error: "Failed to load certificates." });
  }
});

router.post("/certificates", async (req, res) => {
  try {
    const {
      certificate_code,
      registration_id = null,
      student_name,
      college_name,
      domain_title,
      batch_code = "",
      project_title,
      duration_hours = 120,
      mode = "Offline - Pune HQ",
      start_date = null,
      end_date = null,
      issue_date,
      performance_grade = "Excellent",
      mentor_name = "KairoEdge Technical Mentor"
    } = req.body || {};

    if (!student_name || !college_name || !domain_title || !project_title) {
      return res.status(400).json({ error: "Student name, college, domain, and project title are required." });
    }

    const code =
      (certificate_code && certificate_code.trim().toUpperCase()) ||
      `KE-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const issued = issue_date || new Date().toISOString().slice(0, 10);

    await pool.query(
      `INSERT INTO ojt_certificates
        (certificate_code, registration_id, student_name, college_name, domain_title, batch_code, project_title, duration_hours, mode, start_date, end_date, issue_date, performance_grade, mentor_name, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'valid')`,
      [
        code,
        registration_id ? Number(registration_id) : null,
        student_name.trim(),
        college_name.trim(),
        domain_title.trim(),
        batch_code || null,
        project_title.trim(),
        Number(duration_hours || 120),
        mode,
        start_date || null,
        end_date || null,
        issued,
        performance_grade,
        mentor_name
      ]
    );

    if (registration_id) {
      await pool.query("UPDATE ojt_registrations SET status = 'completed' WHERE id = ?", [Number(registration_id)]);
    }

    res.status(201).json({ certificate_code: code });
  } catch (err) {
    console.error("Issue certificate error:", err);
    res.status(500).json({ error: err.code === "ER_DUP_ENTRY" ? "Certificate code already exists." : "Failed to issue certificate." });
  }
});

router.patch("/certificates/:id", async (req, res) => {
  try {
    const { status } = req.body || {};
    await pool.query("UPDATE ojt_certificates SET status = ? WHERE id = ?", [status, Number(req.params.id)]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update certificate." });
  }
});

// ================= SETTINGS =================
router.get("/settings", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM site_settings");
    const settings = {};
    for (const r of rows) settings[r.setting_key] = r.setting_value;
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: "Failed to load settings." });
  }
});

router.put("/settings", async (req, res) => {
  try {
    const updates = req.body || {};
    for (const [key, val] of Object.entries(updates)) {
      await pool.query(
        "INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
        [key, String(val ?? "")]
      );
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to save settings." });
  }
});

export default router;
