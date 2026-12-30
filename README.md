# IIM Sambalpur - Digital Leave Management Portal

An institutional, end-to-end, responsive web-based Leave Management Portal for the **Indian Institute of Management Sambalpur** built with **Next.js 14+ (App Router, TypeScript)**, **Tailwind CSS**, **Supabase (PostgreSQL + RLS + Auth)**, **Resend API (Transactional Email)**, and **Google Gemini Flash API (`@google/genai`)** for AI parent consent verification.

---

## 🏛️ Institutional Overview & Core Workflow

```
[STUDENT SUBMITS] ➔ [PARENT EMAIL RECEIVED] ➔ [GEMINI AI COMPARES] ➔ [OFFICE APPROVE] ➔ [AO APPROVE] ➔ [SHUKLA APPROVE] ➔ [DIGITAL QR PASS ISSUED] ➔ [GATE SECURITY VERIFICATION]
```

1. **Student**: Applies via multi-step form, tracks real-time progress, views rejection reasons, and downloads high-resolution dynamic QR Gate Pass. Includes an in-browser parent email simulation tester to trigger Gemini AI extraction with 1-click.
2. **Administrative Office**: Reviews student data alongside Gemini AI structured extraction table with match indicators (`✓ MATCH` / `❌ MISMATCH`). Approves (forwards to AO) or rejects with mandatory reason.
3. **Academic Officer (AO)**: Evaluates academic lecture absences, assessments, and timetable conflicts. Approves (forwards to Shukla) or rejects with mandatory reason.
4. **Hostel In-Charge (Prof. Shukla)**: Grants hostel night-out curfew clearance, activates the student's Digital Gate Pass, and dispatches automated confirmation emails.
5. **Gate Security Officer**: Real-time Gate Pass Terminal supporting QR payload scans, Application ID (`LS-2026-XXXXX`), or Roll Number. Checks validity and return deadlines, displaying **✓ VALID LEAVE PASS** or **❌ INVALID / EXPIRED PASS**, and logs physical Campus Exit & Return timestamps.
6. **Administrator**: Role-Based Access Control (RBAC), Resend transactional email delivery log inspector with 1-click retry, and immutable system audit trail.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14.2+ (App Router, Server Actions, Route Handlers, TypeScript)
- **Styling**: Tailwind CSS + Lucide Icons (Institutional Deep Navy `#1e3a8a`, Clean White, Amber Accents, Emerald, Crimson)
- **Database & Security**: Supabase PostgreSQL with Row Level Security (RLS) policies
- **AI Verification**: Google Gemini Flash API (`@google/genai`) with structured JSON extraction mode & graceful heuristic fallback
- **Email Service**: Resend API Node SDK with try/catch failure containment and `email_logs` tracking
- **Gate Pass QR**: `qrcode` library for high-density dynamic QR generation
- **Dates**: `date-fns` and localized IST timestamps

---

## 🚀 Quick Start & Local Execution

### 1. Workspace Directory
The project is created at:
```bash
cd "C:\Users\A L SRI YADAV\.gemini\antigravity\scratch\iim-sambalpur-leave-portal"
```
*(Recommendation: Set this directory as your active IDE workspace).*

### 2. Environment Configuration
Inspect or update `.env.local`:
```ini
# Supabase (Optional for local hybrid mode; when provided, connects directly to PostgreSQL)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Google Gemini API (@google/genai)
# Get a free key at: https://aistudio.google.com/
GEMINI_API_KEY=

# Resend API for Transactional Email
# Get a key at: https://resend.com/
RESEND_API_KEY=
RESEND_FROM_EMAIL=IIM Sambalpur Portal <onboarding@resend.dev>

# Institutional Role Emails
OFFICE_EMAIL=office@iimsambalpur.ac.in
AO_EMAIL=ao@iimsambalpur.ac.in
SHUKLA_EMAIL=shukla@iimsambalpur.ac.in
GATE_EMAIL=gate@iimsambalpur.ac.in
ADMIN_EMAIL=admin@iimsambalpur.ac.in
```

### 3. Run Development / Production Server
```bash
# Development
npm run dev

# Production Build & Start
npm run build
npm run start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🎭 Interactive Role Switcher

The top institutional header includes an **Interactive Role Switcher** dropdown. You can switch immediately between personas without logging out or managing passwords:
- **Rahul Sharma** (`STUDENT` - Roll `MBA2026001`)
- **Priya Patel** (`STUDENT` - Roll `MBA2026002`)
- **Amit Verma** (`STUDENT` - Roll `MBA2026003`)
- **Administrative Office** (`OFFICE` - `office@iimsambalpur.ac.in`)
- **Dr. K. N. Rao** (`AO` - `ao@iimsambalpur.ac.in`)
- **Prof. D. P. Shukla** (`SHUKLA` - `shukla@iimsambalpur.ac.in`)
- **Main Gate Security** (`GATE` - `gate@iimsambalpur.ac.in`)
- **Chief System Administrator** (`ADMIN` - `admin@iimsambalpur.ac.in`)

---

## 🗄️ Database Schema & Supabase RLS

Full SQL files are provided:
- **`supabase/migrations/0001_initial_schema.sql`**:
  - Enums: `user_role`, `leave_status`
  - Tables: `profiles`, `leave_applications`, `parent_emails`, `email_verifications`, `gate_records`, `email_logs`, `audit_logs`
  - Granular Row Level Security (RLS) policies for each table
- **`supabase/seed.sql`**:
  - 8 pre-seeded institutional user profiles
  - 4 pre-created applications across distinct workflow stages (`PARENT_EMAIL_PENDING`, `OFFICE_VERIFICATION`, `AO_PENDING`, `FINALLY_APPROVED`)

---

## 🧪 Automated Verification Suite

Run the full end-to-end integration and workflow verification script:
```bash
node scripts/verify-portal.mjs
```
This script tests:
1. User profile retrieval
2. Leave application queue
3. QR code pass generation
4. Gate pass verification (valid vs. unapproved)
5. Gate movement logging (Campus Exit & Return)
6. Inbound parent email webhook + AI verification
7. Office approval transition
8. Mandatory rejection reason check
9. AO academic approval transition
10. Shukla hostel final approval transition
11. Resend email log inspection & retry
12. System audit trail logging
