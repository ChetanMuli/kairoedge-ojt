import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });
const schemaCandidates = [
  path.resolve(__dirname, "../../../database/schema.sql"),
  path.resolve(__dirname, "../../database/schema.sql")
];
const schemaPath = schemaCandidates.find((p) => fs.existsSync(p)) || schemaCandidates[0];

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash || "").split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

const DOMAINS_SEED = [
  {
    slug: "full-stack-node-react-ai",
    title: "Full Stack Development · Node.js + React + MySQL + AI",
    subtitle: "Websites, Dashboards & Admin Panels",
    category: "Full Stack",
    short_desc:
      "Build production web apps end-to-end with React, Node.js, Express, MySQL databases, admin panels, and AI-assisted workflows.",
    syllabus_json: [
      "HTML5, CSS3, Responsive UI & Modern JavaScript / TypeScript",
      "React Components, Hooks, Forms, Dashboards & Role-based Admin Panels",
      "Node.js & Express REST APIs, Validation & Authentication",
      "MySQL Schema Design, Joins, Indexing & Query Optimization",
      "AI-Assisted Coding, Debugging, Testing & Cloud Deployment"
    ],
    tools_json: ["React", "Node.js", "Express", "MySQL", "Git", "AI"],
    final_project:
      "A complete database-driven web portal with student/client login, live dashboards, and admin panel built by your team.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 1,
    sort_order: 1
  },
  {
    slug: "python-full-stack-ai",
    title: "Full Stack Developer · Python Full Stack + AI",
    subtitle: "Python, Web Apps, APIs & AI Integration",
    category: "Full Stack",
    short_desc:
      "Python backend APIs, modern frontend integration, MySQL persistence, and practical LLM/AI feature integration.",
    syllabus_json: [
      "Core Python, OOP & Clean Backend Architecture",
      "Django / FastAPI REST Services & Authentication",
      "Frontend Integration with React / Modern HTML & CSS",
      "MySQL Database Connectivity & ORM Patterns",
      "Integrating AI APIs, Prompt Pipelines & Automated Testing"
    ],
    tools_json: ["Python", "FastAPI", "React", "MySQL", "AI APIs"],
    final_project:
      "An AI-enabled SaaS workflow application with Python API backend, MySQL storage, and responsive dashboard.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 0,
    sort_order: 2
  },
  {
    slug: "java-full-stack-ai",
    title: "Full Stack Java Developer · Java Full Stack + AI",
    subtitle: "Java, Spring Boot, APIs & Enterprise Web",
    category: "Full Stack",
    short_desc:
      "Enterprise Java & Spring Boot microservices, MySQL persistence, React frontend integration, and AI productivity tools.",
    syllabus_json: [
      "Core Java, Collections, Streams & Exception Handling",
      "Spring Boot REST APIs, JPA/Hibernate & Security",
      "MySQL Enterprise Schema Design & Transactions",
      "React Frontend Integration & API Consumption",
      "Unit Testing, Debugging & AI-Assisted Documentation"
    ],
    tools_json: ["Java", "Spring Boot", "MySQL", "React", "AI"],
    final_project:
      "An enterprise campus or client management portal built on Spring Boot, MySQL, and React.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 0,
    sort_order: 3
  },
  {
    slug: "cloud-computing-aws",
    title: "Cloud Computing & AWS Infrastructure with AI",
    subtitle: "Running Software on AWS with AI Automation",
    category: "Cloud & AWS",
    short_desc:
      "Master Linux servers, AWS networking (VPC, IP, DNS, security groups), HTTPS hosting, monitoring, and cloud automation with AI.",
    syllabus_json: [
      "Linux Fundamentals, Server Administration & Shell Scripting",
      "AWS Networking: EC2, VPC, Subnets, Security Rules & Route53 DNS",
      "Hosting Production Web Apps with Custom Domain & SSL/HTTPS",
      "IAM Access Control, CloudWatch Monitoring & Cost Optimization",
      "Cloud Automation, CI/CD Basics & AI-Assisted Operations"
    ],
    tools_json: ["AWS EC2", "Linux", "Nginx", "Route53", "IAM", "AI"],
    final_project:
      "A live multi-tier application hosted on AWS with a custom domain, SSL/HTTPS, monitoring alerts, and security rules.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 1,
    sort_order: 4
  },
  {
    slug: "data-science-analysis-ai",
    title: "Data Science / Data Analysis with AI",
    subtitle: "Company Data, Insights & Dashboards",
    category: "Data Science / Analysis",
    short_desc:
      "Read data from files and MySQL databases, clean datasets, uncover business insights, build visual dashboards, and present findings with AI.",
    syllabus_json: [
      "Python & SQL for Reading Data from Files & Databases",
      "Data Cleaning, Preprocessing & Exploratory Analysis (Pandas)",
      "Statistical Insights, Pattern Discovery & Predictive Modeling",
      "Interactive Charts, KPIs & Executive Business Dashboards",
      "AI-Powered Insight Narration & Stakeholder Presentation"
    ],
    tools_json: ["Python", "SQL", "Pandas", "Power BI", "Excel", "AI"],
    final_project:
      "An executive business analytics dashboard and structured insight report presented to KairoEdge mentors.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 1,
    sort_order: 5
  }
];

const FEE_PLANS_SEED = [
  {
    slug: "regular-ojt",
    title: "Regular OJT Fee",
    badge_text: "Standard",
    amount_inr: 4000,
    regular_amount_inr: 4000,
    savings_text: "Standard fee",
    group_size: 1,
    description: "Standard individual OJT programme fee for 120-hour supervised training.",
    features_json: [
      "120+ Hours Supervised Training",
      "Real-Style Team Project & Logbook",
      "Verifiable OJT Certificate"
    ],
    is_highlighted: 0,
    sort_order: 1
  },
  {
    slug: "single-admission",
    title: "Single Admission",
    badge_text: "Early Bird",
    amount_inr: 3000,
    regular_amount_inr: 4000,
    savings_text: "Save ₹1,000",
    group_size: 1,
    description: "Direct student admission offer for Pune & online OJT cohorts.",
    features_json: [
      "All Regular OJT Benefits Included",
      "AI Tools & Prompt Workflow Training",
      "Resume & Mock Interview Prep"
    ],
    is_highlighted: 0,
    sort_order: 2
  },
  {
    slug: "group-5",
    title: "5-Student Group",
    badge_text: "Most Popular",
    amount_inr: 2500,
    regular_amount_inr: 4000,
    savings_text: "Save ₹1,500 each",
    group_size: 5,
    description: "Ideal for project squads & classmates registering together from the same college.",
    features_json: [
      "Dedicated Project Team Allocation",
      "Shared Group Code Tracking",
      "Weekly Mentor Code & Progress Reviews"
    ],
    is_highlighted: 1,
    sort_order: 3
  },
  {
    slug: "group-10",
    title: "10-Student Group",
    badge_text: "Best Value",
    amount_inr: 1500,
    regular_amount_inr: 4000,
    savings_text: "Save ₹2,500 each",
    group_size: 10,
    description: "Best value per student for bulk college nominations, TPO batches & MoU cohorts.",
    features_json: [
      "College MoU & Attendance Reporting",
      "Custom Batch Scheduling (Offline/Hybrid)",
      "Priority Mentor & Final Evaluation Panel"
    ],
    is_highlighted: 0,
    sort_order: 4
  }
];

const COLLEGES_SEED = [
  ["COEP Technological University, Pune", "COEP", "Pune", "Pune", 1, 1],
  ["Pune Institute of Computer Technology (PICT)", "PICT", "Pune", "Pune", 1, 2],
  ["Vishwakarma Institute of Technology (VIT Pune)", "VIT", "Pune", "Pune", 1, 3],
  ["MIT World Peace University (MIT-WPU), Pune", "MIT-WPU", "Pune", "Pune", 1, 4],
  ["Pimpri Chinchwad College of Engineering (PCCOE)", "PCCOE", "Pune", "Pune", 1, 5],
  ["Cummins College of Engineering for Women, Pune", "CCOEW", "Pune", "Pune", 0, 6],
  ["Bharati Vidyapeeth Deemed University COE, Pune", "BVDU-COE", "Pune", "Pune", 0, 7],
  ["D. Y. Patil College of Engineering, Akurdi, Pune", "DYPCOE", "Pune", "Pune", 1, 8],
  ["Vishwakarma Institute of Information Technology (VIIT)", "VIIT", "Pune", "Pune", 0, 9],
  ["Sinhgad College of Engineering, Vadgaon, Pune", "SCOE", "Pune", "Pune", 1, 10],
  ["JSPM Rajarshi Shahu College of Engineering, Tathawade", "RSCOE", "Pune", "Pune", 1, 11],
  ["Indira College of Engineering and Management, Pune", "ICEM", "Pune", "Pune", 1, 12],
  ["AISSMS College of Engineering, Pune", "AISSMS", "Pune", "Pune", 0, 13],
  ["Modern Education Society's Wadia College of Engineering, Pune", "MESCOE", "Pune", "Pune", 0, 14],
  ["Symbiosis Institute of Technology (SIT Pune)", "SIT", "Pune", "Pune", 0, 15],
  ["Fergusson College (Autonomous), Pune", "FC-PUNE", "Pune", "Pune", 1, 16],
  ["MES Abasaheb Garware College, Pune", "AGC-PUNE", "Pune", "Pune", 0, 17],
  ["Dr. D. Y. Patil Institute of Technology, Pimpri", "DYPIT", "Pune", "Pune", 1, 18],
  ["MIT-ADT University, Loni Kalbhor, Pune", "MIT-ADT", "Pune", "Pune", 0, 19],
  ["Government Polytechnic, Pune", "GP-PUNE", "Pune", "Pune", 1, 20],
  ["Amrutvahini College of Engineering, Sangamner", "AVCOE", "Ahilyanagar", "Sangamner", 1, 21],
  ["Sanjivani College of Engineering, Kopargaon", "SCOE-KPG", "Ahilyanagar", "Kopargaon", 0, 22],
  ["Pravara Rural Engineering College, Loni", "PREC", "Ahilyanagar", "Loni", 0, 23],
  ["K. K. Wagh Institute of Engineering Education & Research", "KKWIEER", "Nashik", "Nashik", 0, 24],
  ["Veermata Jijabai Technological Institute (VJTI)", "VJTI", "Mumbai", "Mumbai", 0, 25],
  ["Walchand College of Engineering, Sangli", "WCE", "Sangli", "Sangli", 0, 26],
  ["Government College of Engineering, Chhatrapati Sambhajinagar", "GECA", "Chhatrapati Sambhajinagar", "Chhatrapati Sambhajinagar", 0, 27]
];

const BATCHES_SEED = [
  {
    batch_code: "KE-AHN-2026-M1",
    title: "Ahilyanagar Branch Morning OJT Batch",
    mode: "Offline (Pune HQ)",
    start_date: "2026-12-21",
    end_date: "2027-02-20",
    timing: "10:00 AM – 12:00 PM IST",
    mentor_name: "KairoEdge Engineering Team (Pune HQ & Ahilyanagar)",
    max_seats: 30,
    status: "upcoming"
  },
  {
    batch_code: "KE-AHN-2027-E1",
    title: "Ahilyanagar Branch Afternoon / Hybrid OJT Batch",
    mode: "Hybrid (Pune + Online)",
    start_date: "2027-01-05",
    end_date: "2027-03-06",
    timing: "04:00 PM – 06:00 PM IST",
    mentor_name: "Senior Full Stack & Cloud Mentors",
    max_seats: 40,
    status: "upcoming"
  },
  {
    batch_code: "KE-ONL-2027-E2",
    title: "Evening Live Corporate OJT Cohort",
    mode: "Online Live",
    start_date: "2027-01-12",
    end_date: "2027-03-13",
    timing: "06:30 PM – 08:30 PM IST",
    mentor_name: "KairoEdge AI & Data Mentors",
    max_seats: 50,
    status: "upcoming"
  }
];

const SETTINGS_SEED = {
  company_name: "KairoEdge Technologies Private Limited",
  city: "Pune (HQ) · Ahilyanagar (IT Company Branch)",
  hero_eyebrow: "PUNE HQ IT COMPANY · AHILYANAGAR BRANCH OFFICE",
  hero_hours: "120+",
  hero_daily: "2–4",
  hero_days: "60",
  announcement_text:
    "KairoEdge Technologies Pvt. Ltd. (Pune HQ & Ahilyanagar IT Branch) — Call / WhatsApp: +91 7083642355",
  phone: "7083642355",
  email: "info@kairoedge.com",
  website: "kairoedge.com",
  address: "Pune HQ: Swami Samarth Society, F-14, Sai Chowk, Pashan Sus-road, Pune 411021 | Regional Branch: Ahilyanagar, Maharashtra",
  admissions_open: "true"
};

async function runSetup() {
  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD ?? "";
  const dbName = process.env.DB_NAME || "kairoedge_ojt";

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
    allowPublicKeyRetrieval: true
  });

  try {
    console.log("Applying database schema from database/schema.sql...");
    const sql = fs.readFileSync(schemaPath, "utf8");
    await conn.query(sql);
    await conn.query(`USE \`${dbName}\``);

    // 1. Seed default Admin
    const adminUser = process.env.ADMIN_USER || "admin";
    const adminPass = process.env.ADMIN_PASSWORD || "admin@123";
    const [existingAdmin] = await conn.query("SELECT id FROM admins WHERE username = ?", [adminUser]);
    if (existingAdmin.length === 0) {
      await conn.query(
        "INSERT INTO admins (username, password_hash, full_name, email, role) VALUES (?, ?, ?, ?, 'super_admin')",
        [adminUser, hashPassword(adminPass), "KairoEdge Pune Admin", "info@kairoedge.com"]
      );
      console.log(`Seeded admin user: ${adminUser}`);
    }

    // 2. Seed OJT Domains
    for (const d of DOMAINS_SEED) {
      await conn.query(
        `INSERT INTO ojt_domains
          (slug, title, subtitle, category, short_desc, syllabus_json, tools_json, final_project, duration_hours, daily_hours, training_days, is_featured, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           subtitle = VALUES(subtitle),
           category = VALUES(category),
           short_desc = VALUES(short_desc),
           syllabus_json = VALUES(syllabus_json),
           tools_json = VALUES(tools_json),
           final_project = VALUES(final_project),
           is_featured = VALUES(is_featured),
           sort_order = VALUES(sort_order)`,
        [
          d.slug,
          d.title,
          d.subtitle,
          d.category,
          d.short_desc,
          JSON.stringify(d.syllabus_json),
          JSON.stringify(d.tools_json),
          d.final_project,
          d.duration_hours,
          d.daily_hours,
          d.training_days,
          d.is_featured,
          d.sort_order
        ]
      );
    }
    // Remove deprecated domains (UI/UX, Mobile, separate Data Analytics & AI Engineering)
    const activeSlugs = DOMAINS_SEED.map((d) => d.slug);
    await conn.query(
      `DELETE FROM ojt_domains WHERE slug NOT IN (${activeSlugs.map(() => "?").join(",")})`,
      activeSlugs
    );
    console.log(`Synced ${DOMAINS_SEED.length} OJT domains.`);

    // 3. Seed Fee Plans
    for (const f of FEE_PLANS_SEED) {
      await conn.query(
        `INSERT INTO ojt_fee_plans
          (slug, title, badge_text, amount_inr, regular_amount_inr, savings_text, group_size, description, features_json, is_highlighted, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           badge_text = VALUES(badge_text),
           amount_inr = VALUES(amount_inr),
           regular_amount_inr = VALUES(regular_amount_inr),
           savings_text = VALUES(savings_text),
           group_size = VALUES(group_size),
           description = VALUES(description),
           features_json = VALUES(features_json),
           is_highlighted = VALUES(is_highlighted),
           sort_order = VALUES(sort_order)`,
        [
          f.slug,
          f.title,
          f.badge_text,
          f.amount_inr,
          f.regular_amount_inr,
          f.savings_text,
          f.group_size,
          f.description,
          JSON.stringify(f.features_json),
          f.is_highlighted,
          f.sort_order
        ]
      );
    }
    console.log(`Seeded ${FEE_PLANS_SEED.length} fee plans.`);

    // 4. Seed Colleges if empty
    const [collegeCount] = await conn.query("SELECT COUNT(*) AS cnt FROM colleges");
    if (collegeCount[0].cnt === 0) {
      for (const c of COLLEGES_SEED) {
        await conn.query(
          "INSERT INTO colleges (name, code, district, city, is_partner_mou, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
          c
        );
      }
      console.log(`Seeded ${COLLEGES_SEED.length} Pune & Maharashtra colleges.`);
    }

    // 5. Seed Batches
    for (const b of BATCHES_SEED) {
      await conn.query(
        `INSERT IGNORE INTO ojt_batches (batch_code, title, mode, start_date, end_date, timing, mentor_name, max_seats, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [b.batch_code, b.title, b.mode, b.start_date, b.end_date, b.timing, b.mentor_name, b.max_seats, b.status]
      );
    }
    console.log(`Seeded ${BATCHES_SEED.length} OJT batches.`);

    // 6. Seed Site Settings (upsert updated defaults)
    for (const [k, v] of Object.entries(SETTINGS_SEED)) {
      await conn.query(
        "INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
        [k, v]
      );
    }

    // Ensure registration columns allow minimal 4-field submission on existing DBs
    await conn.query(
      "ALTER TABLE ojt_registrations MODIFY COLUMN preferred_mode VARCHAR(80) NOT NULL DEFAULT 'Ahilyanagar Branch', MODIFY COLUMN college_name VARCHAR(220) NOT NULL DEFAULT '', MODIFY COLUMN degree VARCHAR(120) NOT NULL DEFAULT '', MODIFY COLUMN branch VARCHAR(120) NOT NULL DEFAULT '', MODIFY COLUMN academic_year VARCHAR(60) NOT NULL DEFAULT ''"
    );

    // 7. Seed one sample verifiable certificate & sample registration if empty
    const [certCount] = await conn.query("SELECT COUNT(*) AS cnt FROM ojt_certificates");
    if (certCount[0].cnt === 0) {
      await conn.query(
        `INSERT INTO ojt_certificates
          (certificate_code, student_name, college_name, domain_title, batch_code, project_title, duration_hours, mode, start_date, end_date, issue_date, performance_grade, mentor_name, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'valid')`,
        [
          "KE-CERT-2026-0101",
          "Aarav Deshmukh",
          "Pune Institute of Computer Technology (PICT)",
          "Full Stack Development · Node.js + React + MySQL + AI",
          "KE-PUNE-2026-W1",
          "AI-Assisted Campus Placement & OJT Tracker Portal",
          120,
          "Offline - Pune HQ",
          "2026-09-01",
          "2026-10-31",
          "2026-11-05",
          "Outstanding",
          "KairoEdge Pune Engineering Lead"
        ]
      );
      console.log("Seeded sample verifiable certificate: KE-CERT-2026-0101");
    }

    const [regCount] = await conn.query("SELECT COUNT(*) AS cnt FROM ojt_registrations");
    if (regCount[0].cnt === 0) {
      const [firstDomain] = await conn.query("SELECT id, title FROM ojt_domains ORDER BY sort_order LIMIT 1");
      const [firstBatch] = await conn.query("SELECT id FROM ojt_batches ORDER BY id LIMIT 1");
      const [singlePlan] = await conn.query("SELECT id, title, amount_inr FROM ojt_fee_plans WHERE slug='single-admission' LIMIT 1");
      await conn.query(
        `INSERT INTO ojt_registrations
          (reg_code, full_name, mobile, email, domain_id, domain_title, college_name, district, degree, branch, academic_year, ojt_hours_required, preferred_mode, fee_plan_id, admission_tier, batch_id, preferred_start, status, payment_status, fee_payable, fee_paid, admin_notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          "KE-OJT-2026-1001",
          "Sneha Kulkarni",
          "9823001122",
          "sneha.kulkarni@example.com",
          firstDomain[0]?.id || null,
          firstDomain[0]?.title || "Full Stack Development · Node.js + React + MySQL + AI",
          "Amrutvahini College of Engineering, Sangamner",
          "Ahilyanagar",
          "B.E. / B.Tech",
          "Computer Science & Engineering",
          "4th Year",
          "120 Hours",
          "Ahilyanagar Branch",
          singlePlan[0]?.id || null,
          singlePlan[0]?.title || "Single Admission",
          firstBatch[0]?.id || null,
          "December 2026",
          "enrolled",
          "paid",
          singlePlan[0]?.amount_inr || 3000,
          singlePlan[0]?.amount_inr || 3000,
          "Assigned to Ahilyanagar OJT Branch Morning Batch (Pune HQ Certificate Track)."
        ]
      );
      console.log("Seeded sample OJT registration: KE-OJT-2026-1001");
    }

    console.log("KairoEdge OJT MySQL setup complete!");
  } finally {
    await conn.end();
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  runSetup().catch((err) => {
    console.error("Database setup failed:", err.message);
    process.exit(1);
  });
}
