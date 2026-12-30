-- ============================================================================
-- IIM SAMBALPUR DIGITAL LEAVE MANAGEMENT PORTAL - SEED DATA
-- ============================================================================

-- Fixed UUIDs for consistent seed data
-- 1. Student 1: Rahul Sharma (DSAI)
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, batch, programme, year, parent_name, parent_email, parent_phone)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    '2025BSDSAI001',
    'Yadav@2007',
    'bsdsai25alsriy@iimsambalpur.ac.in',
    'Rahul Sharma',
    'STUDENT',
    '+91 98765 43210',
    '2025BSDSAI001',
    'BS - DSAI 1',
    'B.Sc DSAI',
    1,
    'Rajesh Sharma',
    'bsdsai25alsriy@iimsambalpur.ac.in',
    '+91 98765 00001'
) ON CONFLICT (email) DO NOTHING;

-- 2. Student 2: Priya Patel (MPP)
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, batch, programme, year, parent_name, parent_email, parent_phone)
VALUES (
    '22222222-2222-2222-2222-222222222222',
    '2025BSMPP001',
    '12345678',
    'priya.patel@iimsambalpur.ac.in',
    'Priya Patel',
    'STUDENT',
    '+91 98765 43211',
    '2025BSMPP001',
    'BS - MPP 1',
    'B.Sc MPP',
    1,
    'Kishore Patel',
    'bsdsai25alsriy@iimsambalpur.ac.in',
    '+91 98765 00002'
) ON CONFLICT (email) DO NOTHING;

-- 3. Office DSAI
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, department, programme, year)
VALUES (
    '44444444-4444-4444-4444-444444444444',
    'BSOFFICEDSAI',
    'dsai@office',
    'officedsai@iimsambalpur.ac.in',
    'BS Office DSAI Desk',
    'OFFICE',
    '+91 66324 00101',
    'OFFICE-DSAI-01',
    'DSAI',
    'ADMINISTRATION',
    0
) ON CONFLICT (email) DO NOTHING;

-- 4. Office MPP
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, department, programme, year)
VALUES (
    '44444444-4444-4444-4444-444444444445',
    'BSOFFICEMPP',
    'mpp@office',
    'officempp@iimsambalpur.ac.in',
    'BS Office MPP Desk',
    'OFFICE',
    '+91 66324 00104',
    'OFFICE-MPP-01',
    'MPP',
    'ADMINISTRATION',
    0
) ON CONFLICT (email) DO NOTHING;

-- 5. Academic Officer (AO)
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, programme, year)
VALUES (
    '55555555-5555-5555-5555-555555555555',
    'AOBS',
    'AO@BSprogram',
    'ao@iimsambalpur.ac.in',
    'Academic Officer (BS Programs)',
    'AO',
    '+91 66324 00102',
    'FAC-AO-01',
    'ACADEMICS',
    0
) ON CONFLICT (email) DO NOTHING;

-- 6. Hostel In-Charge
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, programme, year)
VALUES (
    '66666666-6666-6666-6666-666666666666',
    'HIIIMSBP',
    'HI@BS',
    'hostel.incharge@iimsambalpur.ac.in',
    'Hostel In-Charge Desk',
    'HOSTEL_INCHARGE',
    '+91 66324 00103',
    'HOSTEL-INCHARGE-01',
    'STUDENT AFFAIRS',
    0
) ON CONFLICT (email) DO NOTHING;

-- 7. Gate Security
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, programme, year)
VALUES (
    '77777777-7777-7777-7777-777777777777',
    'GATEBS',
    'gate@iimsambalpur',
    'gate@iimsambalpur.ac.in',
    'Campus Main Gate Security',
    'GATE',
    '+91 66324 00199',
    'SEC-01',
    'SECURITY',
    0
) ON CONFLICT (email) DO NOTHING;

-- 8. System Admin
INSERT INTO profiles (id, username, password, email, full_name, role, phone_number, roll_number, programme, year)
VALUES (
    '88888888-8888-8888-8888-888888888888',
    'ADMINBS',
    'admin@iimsambalpur',
    'admin@iimsambalpur.ac.in',
    'Chief System Administrator',
    'ADMIN',
    '+91 66324 00100',
    'SYS-ADMIN-01',
    'IT & SYSTEMS',
    0
) ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- SEED LEAVE APPLICATIONS
-- ============================================================================

-- App 1: Rahul Sharma (DSAI) - OFFICE_VERIFICATION
INSERT INTO leave_applications (
    id, application_id, student_id, student_name, roll_number, batch, assigned_office, student_phone,
    parent_name, parent_email, parent_phone, leaving_date, returning_date,
    destination, reason, misses_classes, classes_missed, status, created_at
) VALUES (
    'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'LS-2026-00001',
    '11111111-1111-1111-1111-111111111111',
    'Rahul Sharma',
    '2025BSDSAI001',
    'BS - DSAI 1',
    'DSAI',
    '+91 98765 43210',
    'Rajesh Sharma',
    'bsdsai25alsriy@iimsambalpur.ac.in',
    '+91 98765 00001',
    NOW() + INTERVAL '2 days',
    NOW() + INTERVAL '5 days',
    'Bhubaneswar, Odisha',
    'Attending cousin wedding ceremony and family reunion.',
    TRUE,
    '[{"course_name": "Data Structures & Algorithms", "date": "2026-03-12", "time": "10:00 AM"}, {"course_name": "Applied Statistics", "date": "2026-03-13", "time": "02:00 PM"}]'::JSONB,
    'OFFICE_VERIFICATION',
    NOW() - INTERVAL '3 hours'
) ON CONFLICT (application_id) DO NOTHING;

-- App 2: Priya Patel (MPP) - AO_PENDING
INSERT INTO leave_applications (
    id, application_id, student_id, student_name, roll_number, batch, assigned_office, student_phone,
    parent_name, parent_email, parent_phone, leaving_date, returning_date,
    destination, reason, misses_classes, classes_missed, status, created_at
) VALUES (
    'c3333333-cccc-cccc-cccc-cccccccccccc',
    'LS-2026-00003',
    '22222222-2222-2222-2222-222222222222',
    'Priya Patel',
    '2025BSMPP001',
    'BS - MPP 1',
    'MPP',
    '+91 98765 43211',
    'Kishore Patel',
    'bsdsai25alsriy@iimsambalpur.ac.in',
    '+91 98765 00002',
    NOW() + INTERVAL '1 day',
    NOW() + INTERVAL '4 days',
    'Rourkela, Odisha',
    'Specialist dental surgery scheduled at CWS Hospital.',
    TRUE,
    '[{"course_name": "Public Policy Analysis", "date": "2026-03-11", "time": "11:30 AM"}]'::JSONB,
    'AO_PENDING',
    NOW() - INTERVAL '48 hours'
) ON CONFLICT (application_id) DO NOTHING;
