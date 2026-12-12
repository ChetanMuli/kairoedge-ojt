# KairoEdge Technologies Pvt. Ltd. — OJT & Internship Portal

Dedicated multi-page On-the-Job Training (OJT) & Internship portal with a minimal Admin Panel, built in **Node.js + Express + React + TypeScript + MySQL** (`kairoedge_ojt` database).

- **Corporate HQ:** Pune, Maharashtra
- **OJT Training Branch:** Ahilyanagar, Maharashtra
- **Positioning:** Complete your internship in Ahilyanagar and earn an official Corporate IT Company Certificate from KairoEdge Technologies Pvt. Ltd., Pune.

## Pages

- `/` — Home (Hero + 4-field Registration Form: Full Name, Email, Mobile Number, Career Domain)
- `/about` — About OJT (Pune HQ & Ahilyanagar Branch, Objectives, The AI Edge, Skills Beyond Code)
- `/domains` — Career Domains (Filterable tracks, Syllabus Modal, Final Team Projects)
- `/training` — Training & Assessment (4-stage execution, Practical Exposure, Batches)
- `/fees` — Fee Structure (Regular, Single, 5-Student Group, 10-Student Group & Contact)
- `/admin` — Minimal Admin Panel (Registrations table with Search, Domain, Status, Date filters + **Export Excel (.xlsx)** & **Export PDF (.pdf)**)

## Quick Start

1. Run MySQL locally (`127.0.0.1:3306`) and check `server/.env`.
2. Initialize/update the `kairoedge_ojt` database:
   ```bash
   npm run db:setup
   ```
3. Start Backend (`http://127.0.0.1:4005`) and Frontend (`http://localhost:5174`):
   ```bash
   npm run dev:server
   npm run dev:client
   ```
4. Admin Login (`/admin`): `admin` / `admin@123` (configured in `server/.env`).
