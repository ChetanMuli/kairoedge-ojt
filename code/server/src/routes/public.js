import express from "express";
import pool from "../db.js";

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

function generateCode(prefix) {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${rand}`;
}

// GET /api/public/bootstrap
router.get("/bootstrap", async (_req, res) => {
  try {
    const [settingsRows] = await pool.query("SELECT setting_key, setting_value FROM site_settings");
    const settings = {};
    for (const row of settingsRows) {
      settings[row.setting_key] = row.setting_value;
    }

    const [domainRows] = await pool.query(
      "SELECT * FROM ojt_domains WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    );
    const domains = domainRows.map((d) => ({
      ...d,
      syllabus: parseJsonSafe(d.syllabus_json, []),
      tools: parseJsonSafe(d.tools_json, [])
    }));

    const [feeRows] = await pool.query(
      "SELECT * FROM ojt_fee_plans WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    );
    const feePlans = feeRows.map((f) => ({
      ...f,
      features: parseJsonSafe(f.features_json, [])
    }));

    const [batches] = await pool.query(
      `SELECT b.*, COUNT(r.id) AS enrolled_count
       FROM ojt_batches b
       LEFT JOIN ojt_registrations r ON r.batch_id = b.id AND r.status IN ('enrolled','active','completed')
       WHERE b.status IN ('upcoming','ongoing')
       GROUP BY b.id
       ORDER BY b.start_date ASC, b.id ASC`
    );

    const [colleges] = await pool.query(
      "SELECT id, name, code, district, city, is_partner_mou FROM colleges WHERE is_active = 1 ORDER BY sort_order ASC, name ASC"
    );

    res.json({ settings, domains, feePlans, batches, colleges });
  } catch (err) {
    console.error("Bootstrap error:", err);
    res.status(500).json({ error: "Failed to load OJT portal data." });
  }
});

// POST /api/public/registrations
router.post("/registrations", async (req, res) => {
  try {
    const {
      full_name,
      mobile,
      email,
      whatsapp_same = 1,
      domain_id,
      domain_title,
      college_id = null,
      college_name = "",
      district = "Ahilyanagar",
      degree = "",
      branch = "",
      academic_year = "",
      roll_or_prn = "",
      ojt_hours_required = "120 Hours",
      preferred_mode = "Ahilyanagar Branch",
      fee_plan_id = null,
      admission_tier = "Single Admission",
      group_code = "",
      batch_id = null,
      preferred_start = "",
      tpo_or_mentor_name = "",
      notes = ""
    } = req.body || {};

    const cleanName = String(full_name || "").trim();
    const cleanMobile = String(mobile || "").replace(/\D/g, "").slice(-10);
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanCollege = String(college_name || "").trim();

    if (cleanName.length < 2) {
      return res.status(400).json({ error: "Please enter your full name." });
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return res.status(400).json({ error: "Please enter a valid 10-digit Indian mobile number." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    // Resolve domain safely (fallback by title or null FK if DB was not seeded yet)
    let resolvedDomainId = domain_id ? Number(domain_id) : null;
    let resolvedDomainTitle = String(domain_title || "").trim();
    if (resolvedDomainId) {
      const [dRows] = await pool.query("SELECT id, title FROM ojt_domains WHERE id = ?", [resolvedDomainId]);
      if (dRows.length > 0) {
        resolvedDomainId = dRows[0].id;
        resolvedDomainTitle = dRows[0].title;
      } else {
        resolvedDomainId = null;
      }
    }
    if (!resolvedDomainId && resolvedDomainTitle) {
      const [byTitle] = await pool.query("SELECT id, title FROM ojt_domains WHERE title = ? LIMIT 1", [resolvedDomainTitle]);
      if (byTitle.length > 0) {
        resolvedDomainId = byTitle[0].id;
        resolvedDomainTitle = byTitle[0].title;
      }
    }
    if (!resolvedDomainTitle) {
      return res.status(400).json({ error: "Please choose your domain." });
    }

    // Resolve fee plan safely
    let resolvedPlanId = fee_plan_id ? Number(fee_plan_id) : null;
    let resolvedTier = String(admission_tier || "Single Admission").trim();
    let feePayable = 3000;
    if (resolvedPlanId) {
      const [fRows] = await pool.query("SELECT id, title, amount_inr FROM ojt_fee_plans WHERE id = ?", [resolvedPlanId]);
      if (fRows.length > 0) {
        resolvedTier = fRows[0].title;
        feePayable = Number(fRows[0].amount_inr);
      } else {
        resolvedPlanId = null;
      }
    }

    // Validate optional college/batch FKs so stale IDs never violate FK constraints
    let resolvedCollegeId = college_id ? Number(college_id) : null;
    if (resolvedCollegeId) {
      const [cRows] = await pool.query("SELECT id FROM colleges WHERE id = ?", [resolvedCollegeId]);
      if (cRows.length === 0) resolvedCollegeId = null;
    }
    let resolvedBatchId = batch_id ? Number(batch_id) : null;
    if (resolvedBatchId) {
      const [bRows] = await pool.query("SELECT id FROM ojt_batches WHERE id = ?", [resolvedBatchId]);
      if (bRows.length === 0) resolvedBatchId = null;
    }

    // Ensure unique reg_code
    let regCode = generateCode("KE-OJT");
    for (let i = 0; i < 4; i++) {
      const [dup] = await pool.query("SELECT id FROM ojt_registrations WHERE reg_code = ?", [regCode]);
      if (dup.length === 0) break;
      regCode = generateCode("KE-OJT");
    }

    const safeMode = String(preferred_mode || "Ahilyanagar Branch").trim();

    const [result] = await pool.query(
      `INSERT INTO ojt_registrations
        (reg_code, full_name, mobile, email, whatsapp_same, domain_id, domain_title, college_id, college_name, district, degree, branch, academic_year, roll_or_prn, ojt_hours_required, preferred_mode, fee_plan_id, admission_tier, group_code, batch_id, preferred_start, tpo_or_mentor_name, notes, fee_payable)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        regCode,
        cleanName,
        cleanMobile,
        cleanEmail,
        whatsapp_same ? 1 : 0,
        resolvedDomainId,
        resolvedDomainTitle,
        resolvedCollegeId,
        cleanCollege,
        String(district || "Ahilyanagar").trim(),
        String(degree || "").trim(),
        String(branch || "").trim(),
        String(academic_year || "").trim(),
        String(roll_or_prn || "").trim() || null,
        String(ojt_hours_required || "120 Hours").trim(),
        safeMode,
        resolvedPlanId,
        resolvedTier,
        String(group_code || "").trim() || null,
        resolvedBatchId,
        String(preferred_start || "").trim() || null,
        String(tpo_or_mentor_name || "").trim() || null,
        String(notes || "").trim() || null,
        feePayable
      ]
    );

    const [created] = await pool.query(
      "SELECT id, reg_code, full_name, domain_title, college_name, preferred_mode, admission_tier, fee_payable, status, created_at FROM ojt_registrations WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({
      message: "OJT Registration submitted successfully!",
      registration: created[0]
    });
  } catch (err) {
    console.error("Registration error:", err.code, err.sqlMessage || err.message);
    res.status(500).json({ error: "Could not submit registration. Please try again." });
  }
});

// GET /api/public/registrations/track?reg_code=...&mobile_last4=...
router.get("/registrations/track", async (req, res) => {
  try {
    const regCode = String(req.query.reg_code || "").trim().toUpperCase();
    const last4 = String(req.query.mobile_last4 || "").trim();
    if (!regCode || last4.length !== 4) {
      return res.status(400).json({ error: "Provide Registration ID and last 4 digits of mobile number." });
    }
    const [rows] = await pool.query(
      `SELECT r.reg_code, r.full_name, r.domain_title, r.college_name, r.preferred_mode, r.admission_tier,
              r.status, r.payment_status, r.fee_payable, r.fee_paid, r.created_at,
              b.batch_code, b.title AS batch_title, b.timing AS batch_timing, b.start_date
       FROM ojt_registrations r
       LEFT JOIN ojt_batches b ON r.batch_id = b.id
       WHERE UPPER(r.reg_code) = ? AND RIGHT(r.mobile, 4) = ?
       LIMIT 1`,
      [regCode, last4]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "No registration matched that Reference ID and mobile digits." });
    }
    res.json({ registration: rows[0] });
  } catch (err) {
    console.error("Track registration error:", err);
    res.status(500).json({ error: "Failed to look up registration." });
  }
});

// POST /api/public/college-inquiries
router.post("/college-inquiries", async (req, res) => {
  try {
    const {
      college_name,
      district = "Pune",
      contact_person,
      designation = "TPO / OJT Coordinator",
      phone,
      email,
      estimated_students = 25,
      preferred_domains = "",
      preferred_mode = "Hybrid (Pune + Online)",
      expected_start_date = "",
      message = ""
    } = req.body || {};

    if (!college_name || !contact_person || !phone || !email) {
      return res.status(400).json({ error: "College name, contact person, phone, and email are required." });
    }

    const inquiryCode = generateCode("KE-CLG");
    const [result] = await pool.query(
      `INSERT INTO college_partnerships
        (inquiry_code, college_name, district, contact_person, designation, phone, email, estimated_students, preferred_domains, preferred_mode, expected_start_date, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        inquiryCode,
        String(college_name).trim(),
        String(district || "Pune").trim(),
        String(contact_person).trim(),
        String(designation || "TPO / OJT Coordinator").trim(),
        String(phone).trim(),
        String(email).trim(),
        Number(estimated_students || 25),
        String(preferred_domains || "").trim() || null,
        String(preferred_mode || "Hybrid (Pune + Online)").trim(),
        String(expected_start_date || "").trim() || null,
        String(message || "").trim() || null
      ]
    );

    res.status(201).json({
      message: "College OJT partnership inquiry received! Our Pune Academic Team will connect within 24 hours.",
      inquiry_code: inquiryCode,
      id: result.insertId
    });
  } catch (err) {
    console.error("College inquiry error:", err);
    res.status(500).json({ error: "Failed to submit college inquiry." });
  }
});

// GET /api/public/certificates/verify/:code
router.get("/certificates/verify/:code", async (req, res) => {
  try {
    const code = String(req.params.code || "").trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ error: "Please enter a Certificate ID." });
    }
    const [rows] = await pool.query(
      `SELECT certificate_code, student_name, college_name, domain_title, batch_code, project_title,
              duration_hours, mode, start_date, end_date, issue_date, performance_grade, mentor_name, status
       FROM ojt_certificates
       WHERE UPPER(certificate_code) = ?
       LIMIT 1`,
      [code]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Certificate ID not found in KairoEdge OJT records." });
    }
    res.json({ certificate: rows[0] });
  } catch (err) {
    console.error("Verify certificate error:", err);
    res.status(500).json({ error: "Failed to verify certificate." });
  }
});

export default router;
