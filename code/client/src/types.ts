export interface OjtDomain {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  short_desc: string;
  syllabus: string[];
  tools: string[];
  final_project: string;
  duration_hours: number;
  daily_hours: string;
  training_days: number;
  is_featured: number;
  is_active: number;
  sort_order: number;
}

export interface FeePlan {
  id: number;
  slug: string;
  title: string;
  badge_text: string;
  amount_inr: number;
  regular_amount_inr: number;
  savings_text: string;
  group_size: number;
  description: string;
  features: string[];
  is_highlighted: number;
  is_active: number;
  sort_order: number;
}

export interface OjtBatch {
  id: number;
  batch_code: string;
  title: string;
  mode: string;
  start_date: string | null;
  end_date: string | null;
  timing: string;
  mentor_name: string;
  max_seats: number;
  enrolled_count?: number;
  status: string;
}

export interface CollegeItem {
  id: number;
  name: string;
  code: string | null;
  district: string;
  city: string;
  is_partner_mou: number;
  is_active?: number;
  tpo_name?: string | null;
  tpo_phone?: string | null;
}

export interface SiteSettings {
  company_name?: string;
  city?: string;
  hero_eyebrow?: string;
  hero_hours?: string;
  hero_daily?: string;
  hero_days?: string;
  announcement_text?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  admissions_open?: string;
}

export interface OjtRegistration {
  id: number;
  reg_code: string;
  full_name: string;
  mobile: string;
  email: string;
  domain_id: number | null;
  domain_title: string;
  college_name: string;
  district: string;
  degree: string;
  branch: string;
  academic_year: string;
  roll_or_prn: string | null;
  ojt_hours_required: string;
  preferred_mode: string;
  fee_plan_id: number | null;
  admission_tier: string;
  group_code: string | null;
  batch_id: number | null;
  batch_code?: string | null;
  batch_title?: string | null;
  preferred_start: string | null;
  tpo_or_mentor_name: string | null;
  notes: string | null;
  status: "pending" | "contacted" | "enrolled" | "active" | "completed" | "cancelled";
  payment_status: "unpaid" | "partial" | "paid";
  fee_payable: number;
  fee_paid: number;
  admin_notes: string | null;
  created_at: string;
}

export interface CollegeInquiry {
  id: number;
  inquiry_code: string;
  college_name: string;
  district: string;
  contact_person: string;
  designation: string;
  phone: string;
  email: string;
  estimated_students: number;
  preferred_domains: string | null;
  preferred_mode: string;
  expected_start_date: string | null;
  message: string | null;
  status: "new" | "in_discussion" | "mou_signed" | "archived";
  admin_notes: string | null;
  created_at: string;
}

export interface OjtCertificate {
  id?: number;
  certificate_code: string;
  registration_id?: number | null;
  student_name: string;
  college_name: string;
  domain_title: string;
  batch_code: string | null;
  project_title: string;
  duration_hours: number;
  mode: string;
  start_date: string | null;
  end_date: string | null;
  issue_date: string;
  performance_grade: string;
  mentor_name: string;
  status: "valid" | "revoked";
}
