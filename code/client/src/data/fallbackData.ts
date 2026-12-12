import type { CollegeItem, FeePlan, OjtBatch, OjtDomain, SiteSettings } from "../types";

export const FALLBACK_SETTINGS: SiteSettings = {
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

export const FALLBACK_DOMAINS: OjtDomain[] = [
  {
    id: 1,
    slug: "full-stack-node-react-ai",
    title: "Full Stack Development · Node.js + React + MySQL + AI",
    subtitle: "Websites, Dashboards & Admin Panels",
    category: "Full Stack",
    short_desc:
      "Build production web apps end-to-end with React, Node.js, Express, MySQL databases, admin panels, and AI-assisted workflows.",
    syllabus: [
      "HTML5, CSS3, Responsive UI & Modern JavaScript / TypeScript",
      "React Components, Hooks, Forms, Dashboards & Role-based Admin Panels",
      "Node.js & Express REST APIs, Validation & Authentication",
      "MySQL Schema Design, Joins, Indexing & Query Optimization",
      "AI-Assisted Coding, Debugging, Testing & Cloud Deployment"
    ],
    tools: ["React", "Node.js", "Express", "MySQL", "Git", "AI"],
    final_project:
      "A complete database-driven web portal with student/client login, live dashboards, and admin panel built by your team.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 1,
    is_active: 1,
    sort_order: 1
  },
  {
    id: 2,
    slug: "python-full-stack-ai",
    title: "Full Stack Developer · Python Full Stack + AI",
    subtitle: "Python, Web Apps, APIs & AI Integration",
    category: "Full Stack",
    short_desc:
      "Python backend APIs, modern frontend integration, MySQL persistence, and practical LLM/AI feature integration.",
    syllabus: [
      "Core Python, OOP & Clean Backend Architecture",
      "Django / FastAPI REST Services & Authentication",
      "Frontend Integration with React / Modern HTML & CSS",
      "MySQL Database Connectivity & ORM Patterns"
    ],
    tools: ["Python", "FastAPI", "React", "MySQL", "AI APIs"],
    final_project: "An AI-enabled SaaS workflow application with Python API backend and MySQL.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 0,
    is_active: 1,
    sort_order: 2
  },
  {
    id: 3,
    slug: "java-full-stack-ai",
    title: "Full Stack Java Developer · Java Full Stack + AI",
    subtitle: "Java, Spring Boot, APIs & Enterprise Web",
    category: "Full Stack",
    short_desc:
      "Enterprise Java & Spring Boot microservices, MySQL persistence, React frontend integration, and AI productivity tools.",
    syllabus: [
      "Core Java, Collections, Streams & Exception Handling",
      "Spring Boot REST APIs, JPA/Hibernate & Security",
      "MySQL Enterprise Schema Design & Transactions",
      "React Frontend Integration & API Consumption"
    ],
    tools: ["Java", "Spring Boot", "MySQL", "React", "AI"],
    final_project: "An enterprise campus or client portal built on Spring Boot, MySQL, and React.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 0,
    is_active: 1,
    sort_order: 3
  },
  {
    id: 4,
    slug: "cloud-computing-aws",
    title: "Cloud Computing & AWS Infrastructure with AI",
    subtitle: "Running Software on AWS with AI Automation",
    category: "Cloud & AWS",
    short_desc:
      "Master Linux servers, AWS networking (VPC, IP, DNS, security groups), HTTPS hosting, monitoring, and cloud automation with AI.",
    syllabus: [
      "Linux Fundamentals, Server Administration & Shell Scripting",
      "AWS Networking: EC2, VPC, Subnets, Security Rules & Route53 DNS",
      "Hosting Production Web Apps with Custom Domain & SSL/HTTPS",
      "IAM Access Control, CloudWatch Monitoring & Cost Optimization",
      "Cloud Automation, CI/CD Basics & AI-Assisted Operations"
    ],
    tools: ["AWS EC2", "Linux", "Nginx", "Route53", "IAM", "AI"],
    final_project:
      "A live multi-tier application hosted on AWS with a custom domain, SSL/HTTPS, monitoring alerts, and security rules.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 1,
    is_active: 1,
    sort_order: 4
  },
  {
    id: 5,
    slug: "data-science-analysis-ai",
    title: "Data Science / Data Analysis with AI",
    subtitle: "Company Data, Insights & Dashboards",
    category: "Data Science / Analysis",
    short_desc:
      "Read data from files and MySQL databases, clean datasets, uncover business insights, build visual dashboards, and present findings with AI.",
    syllabus: [
      "Python & SQL for Reading Data from Files & Databases",
      "Data Cleaning, Preprocessing & Exploratory Analysis (Pandas)",
      "Statistical Insights, Pattern Discovery & Predictive Modeling",
      "Interactive Charts, KPIs & Executive Business Dashboards",
      "AI-Powered Insight Narration & Stakeholder Presentation"
    ],
    tools: ["Python", "SQL", "Pandas", "Power BI", "Excel", "AI"],
    final_project:
      "An executive business analytics dashboard and structured insight report presented to KairoEdge mentors.",
    duration_hours: 120,
    daily_hours: "2 Hours Daily",
    training_days: 60,
    is_featured: 1,
    is_active: 1,
    sort_order: 5
  }
];

export const FALLBACK_FEE_PLANS: FeePlan[] = [
  {
    id: 1,
    slug: "regular-ojt",
    title: "Regular OJT Fee",
    badge_text: "Standard",
    amount_inr: 4000,
    regular_amount_inr: 4000,
    savings_text: "Standard fee",
    group_size: 1,
    description: "Standard individual OJT programme fee.",
    features: [],
    is_highlighted: 0,
    is_active: 1,
    sort_order: 1
  },
  {
    id: 2,
    slug: "single-admission",
    title: "Single Admission",
    badge_text: "Early Bird",
    amount_inr: 3000,
    regular_amount_inr: 4000,
    savings_text: "Save ₹1,000",
    group_size: 1,
    description: "Single admission offer.",
    features: [],
    is_highlighted: 0,
    is_active: 1,
    sort_order: 2
  },
  {
    id: 3,
    slug: "group-5",
    title: "5-Student Group",
    badge_text: "Most Popular",
    amount_inr: 2500,
    regular_amount_inr: 4000,
    savings_text: "Save ₹1,500 each",
    group_size: 5,
    description: "5-student group offer.",
    features: [],
    is_highlighted: 1,
    is_active: 1,
    sort_order: 3
  },
  {
    id: 4,
    slug: "group-10",
    title: "10-Student Group",
    badge_text: "Best Value",
    amount_inr: 1500,
    regular_amount_inr: 4000,
    savings_text: "Save ₹2,500 each",
    group_size: 10,
    description: "10-student group offer.",
    features: [],
    is_highlighted: 0,
    is_active: 1,
    sort_order: 4
  }
];

export const FALLBACK_COLLEGES: CollegeItem[] = [];

export const FALLBACK_BATCHES: OjtBatch[] = [
  {
    id: 1,
    batch_code: "KE-AHN-2026-M1",
    title: "Ahilyanagar IT Branch — Morning Batch",
    mode: "Offline (Ahilyanagar IT Branch)",
    start_date: "2026-12-21",
    end_date: "2027-02-20",
    timing: "10:00 AM – 12:00 PM IST",
    mentor_name: "KairoEdge Pune & Ahilyanagar Team",
    max_seats: 30,
    enrolled_count: 14,
    status: "upcoming"
  },
  {
    id: 2,
    batch_code: "KE-AHN-2027-E1",
    title: "Ahilyanagar IT Branch — Hybrid Batch",
    mode: "Hybrid (Ahilyanagar Branch + Pune Mentors)",
    start_date: "2027-01-05",
    end_date: "2027-03-06",
    timing: "04:00 PM – 06:00 PM IST",
    mentor_name: "Senior Full Stack & Cloud Mentors",
    max_seats: 40,
    enrolled_count: 19,
    status: "upcoming"
  }
];

export const MAHARASHTRA_DISTRICTS = ["Ahilyanagar", "Pune"];
