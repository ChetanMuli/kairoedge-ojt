-- ============================================================================
-- KAIROEDGE OJT PORTAL — INITIAL SEED DATA (`kairoedge_ojt`)
-- Import after schema.sql: mysql kairoedge_ojt < database/seed.sql
-- (Or simply run: npm run setup --prefix code/server)
-- ============================================================================

USE `kairoedge_ojt`;

INSERT INTO `ojt_domains`
  (`slug`, `title`, `subtitle`, `category`, `short_desc`, `syllabus_json`, `tools_json`, `final_project`, `duration_hours`, `daily_hours`, `training_days`, `is_featured`, `is_active`, `sort_order`)
VALUES
  (
    'full-stack-node-react-ai',
    'Full Stack Development · Node.js + React + MySQL + AI',
    'Websites, Dashboards & Admin Panels',
    'Full Stack',
    'Build production web apps end-to-end with React, Node.js, Express, MySQL databases, admin panels, and AI-assisted workflows.',
    '["HTML5, CSS3, Responsive UI & Modern JavaScript / TypeScript","React Components, Hooks, Forms, Dashboards & Role-based Admin Panels","Node.js & Express REST APIs, Validation & Authentication","MySQL Schema Design, Joins, Indexing & Query Optimization","AI-Assisted Coding, Debugging, Testing & Cloud Deployment"]',
    '["React","Node.js","Express","MySQL","Git","AI"]',
    'A complete database-driven web portal with student/client login, live dashboards, and admin panel built by your team.',
    120, '2 Hours Daily', 60, 1, 1, 1
  ),
  (
    'python-full-stack-ai',
    'Full Stack Developer · Python Full Stack + AI',
    'Python, Web Apps, APIs & AI Integration',
    'Full Stack',
    'Python backend APIs, modern frontend integration, MySQL persistence, and practical LLM/AI feature integration.',
    '["Core Python, OOP & Clean Backend Architecture","Django / FastAPI REST Services & Authentication","Frontend Integration with React / Modern HTML & CSS","MySQL Database Connectivity & ORM Patterns","Integrating AI APIs, Prompt Pipelines & Automated Testing"]',
    '["Python","FastAPI","React","MySQL","AI APIs"]',
    'An AI-enabled SaaS workflow application with Python API backend, MySQL storage, and responsive dashboard.',
    120, '2 Hours Daily', 60, 0, 1, 2
  ),
  (
    'java-full-stack-ai',
    'Full Stack Java Developer · Java Full Stack + AI',
    'Java, Spring Boot, APIs & Enterprise Web',
    'Full Stack',
    'Enterprise Java & Spring Boot microservices, MySQL persistence, React frontend integration, and AI productivity tools.',
    '["Core Java, Collections, Streams & Exception Handling","Spring Boot REST APIs, JPA/Hibernate & Security","MySQL Enterprise Schema Design & Transactions","React Frontend Integration & API Consumption","Unit Testing, Debugging & AI-Assisted Documentation"]',
    '["Java","Spring Boot","MySQL","React","AI"]',
    'An enterprise campus or client management portal built on Spring Boot, MySQL, and React.',
    120, '2 Hours Daily', 60, 0, 1, 3
  ),
  (
    'cloud-computing-aws',
    'Cloud Computing & AWS Infrastructure with AI',
    'Running Software on AWS with AI Automation',
    'Cloud & AWS',
    'Master Linux servers, AWS networking (VPC, IP, DNS, security groups), HTTPS hosting, monitoring, and cloud automation with AI.',
    '["Linux Fundamentals, Server Administration & Shell Scripting","AWS Networking: EC2, VPC, Subnets, Security Rules & Route53 DNS","Hosting Production Web Apps with Custom Domain & SSL/HTTPS","IAM Access Control, CloudWatch Monitoring & Cost Optimization","Cloud Automation, CI/CD Basics & AI-Assisted Operations"]',
    '["AWS EC2","Linux","Nginx","Route53","IAM","AI"]',
    'A live multi-tier application hosted on AWS with a custom domain, SSL/HTTPS, monitoring alerts, and security rules.',
    120, '2 Hours Daily', 60, 1, 1, 4
  ),
  (
    'data-science-analysis-ai',
    'Data Science / Data Analysis with AI',
    'Company Data, Insights & Dashboards',
    'Data Science / Analysis',
    'Read data from files and MySQL databases, clean datasets, uncover business insights, build visual dashboards, and present findings with AI.',
    '["Python & SQL for Reading Data from Files & Databases","Data Cleaning, Preprocessing & Exploratory Analysis (Pandas)","Statistical Insights, Pattern Discovery & Predictive Modeling","Interactive Charts, KPIs & Executive Business Dashboards","AI-Powered Insight Narration & Stakeholder Presentation"]',
    '["Python","SQL","Pandas","Power BI","Excel","AI"]',
    'An executive business analytics dashboard and structured insight report presented to KairoEdge mentors.',
    120, '2 Hours Daily', 60, 1, 1, 5
  )
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  category = VALUES(category),
  short_desc = VALUES(short_desc),
  syllabus_json = VALUES(syllabus_json),
  tools_json = VALUES(tools_json),
  final_project = VALUES(final_project),
  sort_order = VALUES(sort_order);

INSERT INTO `ojt_fee_plans`
  (`slug`, `title`, `badge_text`, `amount_inr`, `regular_amount_inr`, `savings_text`, `group_size`, `description`, `features_json`, `is_highlighted`, `is_active`, `sort_order`)
VALUES
  ('regular-ojt', 'Regular OJT Fee', 'Standard', 4000, 4000, 'Standard fee', 1, 'Standard individual OJT programme fee.', '[]', 0, 1, 1),
  ('single-admission', 'Single Admission', 'Early Bird', 3000, 4000, 'Save ₹1,000', 1, 'Single admission offer.', '[]', 0, 1, 2),
  ('group-5', '5-Student Group', 'Most Popular', 2500, 4000, 'Save ₹1,500 each', 5, '5-student group offer.', '[]', 1, 1, 3),
  ('group-10', '10-Student Group', 'Best Value', 1500, 4000, 'Save ₹2,500 each', 10, '10-student group offer.', '[]', 0, 1, 4)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  amount_inr = VALUES(amount_inr),
  savings_text = VALUES(savings_text),
  is_highlighted = VALUES(is_highlighted);

INSERT INTO `site_settings` (`setting_key`, `setting_value`) VALUES
  ('company_name', 'KairoEdge Technologies Private Limited'),
  ('city', 'Pune (HQ) · Ahilyanagar (IT Company Branch)'),
  ('hero_eyebrow', 'PUNE HQ IT COMPANY · AHILYANAGAR BRANCH OFFICE'),
  ('hero_hours', '120+'),
  ('hero_daily', '2–4'),
  ('hero_days', '60'),
  ('phone', '7083642355'),
  ('email', 'info@kairoedge.com'),
  ('website', 'kairoedge.com'),
  ('address', 'Pune HQ: Swami Samarth Society, F-14, Sai Chowk, Pashan Sus-road, Pune 411021 | Regional Branch: Ahilyanagar, Maharashtra'),
  ('admissions_open', 'true')
ON DUPLICATE KEY UPDATE
  setting_value = VALUES(setting_value);
