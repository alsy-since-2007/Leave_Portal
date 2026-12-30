-- ============================================================================
-- IIM SAMBALPUR DIGITAL LEAVE MANAGEMENT PORTAL - DATABASE SCHEMA
-- ============================================================================

-- 1. Create Enums
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('STUDENT', 'OFFICE', 'AO', 'HOSTEL_INCHARGE', 'GATE', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE leave_status AS ENUM (
        'SUBMITTED',
        'PARENT_EMAIL_PENDING',
        'OFFICE_VERIFICATION',
        'OFFICE_APPROVED',
        'AO_PENDING',
        'AO_APPROVED',
        'HOSTEL_INCHARGE_PENDING',
        'HI_PENDING',
        'HI_APPROVED',
        'FINALLY_APPROVED',
        'REJECTED',
        'EXPIRED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'STUDENT',
    phone_number TEXT,
    roll_number TEXT UNIQUE,
    batch TEXT,
    department TEXT,
    programme TEXT DEFAULT 'B.Sc',
    year INT DEFAULT 1,
    parent_name TEXT,
    parent_email TEXT,
    parent_phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Leave Applications Table
CREATE TABLE IF NOT EXISTS leave_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id TEXT UNIQUE NOT NULL,
    student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    roll_number TEXT NOT NULL,
    batch TEXT NOT NULL DEFAULT 'BS - DSAI 1',
    assigned_office TEXT NOT NULL DEFAULT 'DSAI',
    student_phone TEXT NOT NULL,
    parent_name TEXT NOT NULL,
    parent_email TEXT NOT NULL,
    parent_phone TEXT NOT NULL,
    leaving_date TIMESTAMPTZ NOT NULL,
    returning_date TIMESTAMPTZ NOT NULL,
    duration_days NUMERIC NOT NULL DEFAULT 0,
    duration_hours NUMERIC NOT NULL DEFAULT 0,
    destination TEXT NOT NULL,
    reason TEXT NOT NULL,
    misses_classes BOOLEAN NOT NULL DEFAULT FALSE,
    classes_missed JSONB NOT NULL DEFAULT '[]'::JSONB,
    status leave_status NOT NULL DEFAULT 'OFFICE_VERIFICATION',
    rejection_authority TEXT,
    rejection_reason TEXT,
    rejected_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast lookup by status and student_id
CREATE INDEX IF NOT EXISTS idx_leave_apps_student_id ON leave_applications(student_id);
CREATE INDEX IF NOT EXISTS idx_leave_apps_status ON leave_applications(status);
CREATE INDEX IF NOT EXISTS idx_leave_apps_application_id ON leave_applications(application_id);
CREATE INDEX IF NOT EXISTS idx_leave_apps_roll_number ON leave_applications(roll_number);
CREATE INDEX IF NOT EXISTS idx_leave_apps_assigned_office ON leave_applications(assigned_office);

-- 4. Parent Emails Table
CREATE TABLE IF NOT EXISTS parent_emails (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id TEXT NOT NULL REFERENCES leave_applications(application_id) ON DELETE CASCADE,
    sender_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    body_text TEXT NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Email Verifications (AI Extracted Data & Comparison)
CREATE TABLE IF NOT EXISTS email_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id TEXT NOT NULL REFERENCES leave_applications(application_id) ON DELETE CASCADE,
    student_name_match BOOLEAN NOT NULL DEFAULT FALSE,
    leaving_date_match BOOLEAN NOT NULL DEFAULT FALSE,
    returning_date_match BOOLEAN NOT NULL DEFAULT FALSE,
    overall_match BOOLEAN NOT NULL DEFAULT FALSE,
    ai_extracted_data JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Gate Records Table
CREATE TABLE IF NOT EXISTS gate_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id TEXT NOT NULL REFERENCES leave_applications(application_id) ON DELETE CASCADE,
    gate_security_id UUID REFERENCES profiles(id),
    exit_time TIMESTAMPTZ,
    return_time TIMESTAMPTZ,
    gate_name TEXT NOT NULL DEFAULT 'Main Gate',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Email Logs Table
CREATE TABLE IF NOT EXISTS email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id TEXT,
    recipient TEXT NOT NULL,
    subject TEXT NOT NULL,
    email_type TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('SENT', 'FAILED')),
    error_message TEXT,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT,
    user_role TEXT NOT NULL,
    action TEXT NOT NULL,
    application_id TEXT,
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE gate_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is admin/staff
CREATE OR REPLACE FUNCTION auth_user_role()
RETURNS TEXT AS $$
    SELECT role::TEXT FROM profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Users can view their own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id OR auth_user_role() IN ('OFFICE', 'AO', 'HOSTEL_INCHARGE', 'GATE', 'ADMIN'));

CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles"
    ON profiles FOR ALL
    USING (auth_user_role() = 'ADMIN');

-- Leave Applications Policies
CREATE POLICY "Students and staff can view applications"
    ON leave_applications FOR SELECT
    USING (
        auth.uid() IS NULL OR
        student_id = auth.uid() OR 
        auth_user_role() IN ('OFFICE', 'AO', 'HOSTEL_INCHARGE', 'GATE', 'ADMIN')
    );

CREATE POLICY "Students can insert own applications"
    ON leave_applications FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Staff can update applications per stage"
    ON leave_applications FOR UPDATE
    USING (auth.uid() IS NULL OR auth_user_role() IN ('OFFICE', 'AO', 'HOSTEL_INCHARGE', 'ADMIN'));

-- Parent Emails Policies
CREATE POLICY "Staff and application owners can view parent emails"
    ON parent_emails FOR SELECT
    USING (
        auth_user_role() IN ('OFFICE', 'AO', 'HOSTEL_INCHARGE', 'ADMIN') OR
        EXISTS (
            SELECT 1 FROM leave_applications
            WHERE leave_applications.application_id = parent_emails.application_id
            AND leave_applications.student_id = auth.uid()
        )
    );

CREATE POLICY "System/Webhooks can insert parent emails"
    ON parent_emails FOR INSERT
    WITH CHECK (true);

-- Email Verifications Policies
CREATE POLICY "Staff and application owners can view email verifications"
    ON email_verifications FOR SELECT
    USING (
        auth_user_role() IN ('OFFICE', 'AO', 'HOSTEL_INCHARGE', 'ADMIN') OR
        EXISTS (
            SELECT 1 FROM leave_applications
            WHERE leave_applications.application_id = email_verifications.application_id
            AND leave_applications.student_id = auth.uid()
        )
    );

CREATE POLICY "System/Webhooks can insert email verifications"
    ON email_verifications FOR ALL
    WITH CHECK (true);

-- Gate Records Policies
CREATE POLICY "Gate officers and admins can view and insert gate records"
    ON gate_records FOR SELECT
    USING (auth_user_role() IN ('GATE', 'ADMIN', 'OFFICE', 'HOSTEL_INCHARGE') OR EXISTS (
        SELECT 1 FROM leave_applications
        WHERE leave_applications.application_id = gate_records.application_id
        AND leave_applications.student_id = auth.uid()
    ));

CREATE POLICY "Gate officers can insert/update gate records"
    ON gate_records FOR ALL
    USING (auth_user_role() IN ('GATE', 'ADMIN'));

-- Email Logs Policies
CREATE POLICY "Admins can view email logs"
    ON email_logs FOR SELECT
    USING (auth_user_role() = 'ADMIN');

CREATE POLICY "System can insert email logs"
    ON email_logs FOR INSERT
    WITH CHECK (true);

-- Audit Logs Policies
CREATE POLICY "Admins and reviewers can view audit logs"
    ON audit_logs FOR SELECT
    USING (auth_user_role() IN ('OFFICE', 'AO', 'HOSTEL_INCHARGE', 'ADMIN'));

CREATE POLICY "System can insert audit logs"
    ON audit_logs FOR INSERT
    WITH CHECK (true);
