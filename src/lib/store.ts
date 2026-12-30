import {
  UserProfile,
  LeaveApplication,
  ParentEmail,
  EmailVerification,
  GateRecord,
  EmailLog,
  AuditLog,
  FullLeaveApplicationDetails,
  CreateLeaveApplicationInput,
  LeaveStatus,
  UserRole,
  BatchType,
  OfficeDepartment,
} from './types';
import { createServerClient } from './supabase/server';

export const DEFAULT_TEST_EMAIL = process.env.DEFAULT_TEST_EMAIL || 'bsdsai25alsriy@iimsambalpur.ac.in';

// ============================================================================
// INITIAL SEED USERS WITH CONFIGURED CREDENTIALS
// ============================================================================

export const SEED_PROFILES: UserProfile[] = [
  // Student 1 (Clean Primary - Zero Initial Applications)
  {
    id: '11111111-1111-1111-1111-111111111111',
    username: 'MBA2026001',
    password: 'Yadav@2007', // Also accepts '12345678' or 'password123'
    email: 'rahul.sharma@iimsambalpur.ac.in',
    full_name: 'Rahul Sharma',
    role: 'STUDENT',
    roll_number: 'MBA2026001',
    programme: 'MBA in Management (BS Program)',
    batch: 'BS - DSAI 1',
    year: 1,
    phone_number: '+91 98765 43210',
    parent_name: 'Rajesh Sharma',
    parent_email: DEFAULT_TEST_EMAIL,
    parent_phone: '+91 98765 00001',
  },
  // Student 2 (Pre-populated at Parent Email / Office Verification Stage)
  {
    id: '22222222-2222-2222-2222-222222222222',
    username: 'MBA2026012',
    password: 'password123',
    email: 'ananya.roy@iimsambalpur.ac.in',
    full_name: 'Ananya Roy',
    role: 'STUDENT',
    roll_number: 'MBA2026012',
    programme: 'BS in Data Science & Artificial Intelligence',
    batch: 'BS - DSAI 1',
    year: 1,
    phone_number: '+91 98765 43212',
    parent_name: 'Debashis Roy',
    parent_email: 'debashis.roy@gmail.com',
    parent_phone: '+91 98765 00012',
  },
  // Student 3 (Pre-populated at Academic Officer Review Stage)
  {
    id: '33333333-3333-3333-3333-333333333333',
    username: 'MBA2026025',
    password: 'password123',
    email: 'vikas.verma@iimsambalpur.ac.in',
    full_name: 'Vikas Verma',
    role: 'STUDENT',
    roll_number: 'MBA2026025',
    programme: 'BS in Management & Public Policy',
    batch: 'BS - MPP 1',
    year: 1,
    phone_number: '+91 98765 43225',
    parent_name: 'Sunil Verma',
    parent_email: 'sunil.verma@gmail.com',
    parent_phone: '+91 98765 00025',
  },
  // Student 4 (Pre-populated at Hostel In-Charge Review Stage)
  {
    id: '44444444-4444-4444-4444-444444444448',
    username: 'MBA2026038',
    password: 'password123',
    email: 'sneha.reddy@iimsambalpur.ac.in',
    full_name: 'Sneha Reddy',
    role: 'STUDENT',
    roll_number: 'MBA2026038',
    programme: 'BS in Data Science & Artificial Intelligence',
    batch: 'BS - DSAI 2',
    year: 1,
    phone_number: '+91 98765 43238',
    parent_name: 'Venkat Reddy',
    parent_email: 'venkat.reddy@gmail.com',
    parent_phone: '+91 98765 00038',
  },
  // Legacy alias profile for backward compatibility
  {
    id: '22222222-2222-2222-2222-222222222220',
    username: '2025BSMPP001',
    password: '12345678',
    email: DEFAULT_TEST_EMAIL,
    full_name: 'Priya Patel',
    role: 'STUDENT',
    roll_number: '2025BSMPP001',
    programme: 'BS in Management & Public Policy',
    batch: 'BS - MPP 1',
    year: 1,
    phone_number: '+91 98765 43211',
    parent_name: 'Kishore Patel',
    parent_email: DEFAULT_TEST_EMAIL,
    parent_phone: '+91 98765 00002',
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    username: 'BSOFFICEDSAI',
    password: 'dsai@office',
    email: DEFAULT_TEST_EMAIL,
    full_name: 'Administrative Office (DSAI)',
    role: 'OFFICE',
    office_department: 'DSAI',
    phone_number: '+91 66324 00101',
    programme: 'BS - DSAI Office',
    year: 0,
  },
  {
    id: '44444444-4444-4444-4444-444444444445',
    username: 'BSOFFICEMPP',
    password: 'mpp@office',
    email: DEFAULT_TEST_EMAIL,
    full_name: 'Administrative Office (MPP)',
    role: 'OFFICE',
    office_department: 'MPP',
    phone_number: '+91 66324 00102',
    programme: 'BS - MPP Office',
    year: 0,
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    username: 'AOBS',
    password: 'AO@BSprogram',
    email: DEFAULT_TEST_EMAIL,
    full_name: 'Academic Officer (BS Programs)',
    role: 'AO',
    phone_number: '+91 66324 00103',
    programme: 'ACADEMICS',
    year: 0,
  },
  {
    id: '66666666-6666-6666-6666-666666666666',
    username: 'HIIIMSBP',
    password: 'HI@BS',
    email: DEFAULT_TEST_EMAIL,
    full_name: 'Hostel In-Charge',
    role: 'HOSTEL_INCHARGE',
    phone_number: '+91 66324 00104',
    programme: 'STUDENT AFFAIRS',
    year: 0,
  },
  {
    id: '77777777-7777-7777-7777-777777777777',
    username: 'GATEBS',
    password: 'gate@iimsambalpur',
    email: DEFAULT_TEST_EMAIL,
    full_name: 'Main Gate Security Officer',
    role: 'GATE',
    phone_number: '+91 66324 00199',
    programme: 'SECURITY',
    year: 0,
  },
  {
    id: '88888888-8888-8888-8888-888888888888',
    username: 'ADMINBS',
    password: 'admin@iimsambalpur',
    email: DEFAULT_TEST_EMAIL,
    full_name: 'Chief System Administrator',
    role: 'ADMIN',
    phone_number: '+91 66324 00100',
    programme: 'IT & SYSTEMS',
    year: 0,
  },
];

const now = new Date();
const dateAfterDays = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();
const dateBeforeHours = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();

// Note: Rahul Sharma (MBA2026001) starts completely clean with ZERO initial applications.
export const SEED_APPLICATIONS: LeaveApplication[] = [
  // Student 2: Ananya Roy - In Office Review / Parent Verification
  {
    id: 'b2222222-2222-2222-2222-222222222222',
    application_id: 'LS-2026-00012',
    student_id: '22222222-2222-2222-2222-222222222222',
    student_name: 'Ananya Roy',
    roll_number: 'MBA2026012',
    batch: 'BS - DSAI 1',
    assigned_office: 'DSAI',
    student_phone: '+91 98765 43212',
    parent_name: 'Debashis Roy',
    parent_email: 'debashis.roy@gmail.com',
    parent_phone: '+91 98765 00012',
    leaving_date: dateAfterDays(2),
    returning_date: dateAfterDays(4),
    duration_days: 2,
    duration_hours: 0,
    destination: 'Bhubaneswar, Odisha',
    reason: "Sister's convocation ceremony at Utkal University.",
    misses_classes: false,
    classes_missed: [],
    status: 'OFFICE_VERIFICATION',
    created_at: dateBeforeHours(6),
    updated_at: dateBeforeHours(6),
  },
  // Student 3: Vikas Verma - In AO Review
  {
    id: 'c3333333-3333-3333-3333-333333333333',
    application_id: 'LS-2026-00025',
    student_id: '33333333-3333-3333-3333-333333333333',
    student_name: 'Vikas Verma',
    roll_number: 'MBA2026025',
    batch: 'BS - MPP 1',
    assigned_office: 'MPP',
    student_phone: '+91 98765 43225',
    parent_name: 'Sunil Verma',
    parent_email: 'sunil.verma@gmail.com',
    parent_phone: '+91 98765 00025',
    leaving_date: dateAfterDays(3),
    returning_date: dateAfterDays(6),
    duration_days: 3,
    duration_hours: 0,
    destination: 'Kolkata, West Bengal',
    reason: 'National Case Study Competition finalist representation.',
    misses_classes: true,
    classes_missed: [
      { course_name: 'Public Policy Analysis', date: dateAfterDays(3).split('T')[0], time: '10:00 AM' },
    ],
    status: 'AO_PENDING',
    created_at: dateBeforeHours(24),
    updated_at: dateBeforeHours(12),
  },
  // Student 4: Sneha Reddy - In Hostel In-Charge Review (HI_PENDING)
  {
    id: 'd4444444-4444-4444-4444-444444444448',
    application_id: 'LS-2026-00038',
    student_id: '44444444-4444-4444-4444-444444444448',
    student_name: 'Sneha Reddy',
    roll_number: 'MBA2026038',
    batch: 'BS - DSAI 2',
    assigned_office: 'DSAI',
    student_phone: '+91 98765 43238',
    parent_name: 'Venkat Reddy',
    parent_email: 'venkat.reddy@gmail.com',
    parent_phone: '+91 98765 00038',
    leaving_date: dateAfterDays(4),
    returning_date: dateAfterDays(7),
    duration_days: 3,
    duration_hours: 0,
    destination: 'Hyderabad, Telangana',
    reason: 'Scheduled medical checkup and family function.',
    misses_classes: false,
    classes_missed: [],
    status: 'HI_PENDING',
    created_at: dateBeforeHours(36),
    updated_at: dateBeforeHours(6),
  },
];

export const SEED_PARENT_EMAILS: ParentEmail[] = [
  {
    id: 'pe-222',
    application_id: 'LS-2026-00012',
    sender_email: 'debashis.roy@gmail.com',
    subject: 'Parent Consent for Leave: Ananya Roy (MBA2026012)',
    body_text: `Respected Authorities,\n\nI, Debashis Roy, father of Ananya Roy (Roll No: MBA2026012), confirm and grant consent for her leave from campus to travel to Bhubaneswar for her sister's convocation.\n\nKindly approve her leave application.\n\nWarm regards,\nDebashis Roy\nPhone: +91 98765 00012`,
    received_at: dateBeforeHours(5),
  },
];

export const SEED_EMAIL_VERIFICATIONS: EmailVerification[] = [
  {
    id: 'ev-222',
    application_id: 'LS-2026-00012',
    student_name_match: true,
    leaving_date_match: true,
    returning_date_match: true,
    overall_match: true,
    ai_extracted_data: {
      studentName: 'Ananya Roy',
      rollNumber: 'MBA2026012',
      parentName: 'Debashis Roy',
      leavingDate: dateAfterDays(2).split('T')[0],
      returningDate: dateAfterDays(4).split('T')[0],
      hasExplicitConsent: true,
      confidenceScore: 0.99,
      notes: 'Parent consent verified.',
    },
    created_at: dateBeforeHours(5),
  },
];

export const SEED_GATE_RECORDS: GateRecord[] = [];

export const SEED_EMAIL_LOGS: EmailLog[] = [
  {
    id: 'el-1',
    application_id: 'LS-2026-00012',
    recipient: DEFAULT_TEST_EMAIL,
    subject: 'Parent Notification: Leave Request for Ananya Roy (LS-2026-00012)',
    email_type: 'PARENT_NOTIFICATION',
    status: 'SENT',
    sent_at: dateBeforeHours(6),
  },
];

export const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'al-1',
    user_id: '22222222-2222-2222-2222-222222222222',
    user_role: 'STUDENT',
    action: 'SUBMIT_APPLICATION',
    application_id: 'LS-2026-00012',
    comment: 'Leave application submitted for BS - DSAI 1. Routed to Office DSAI.',
    created_at: dateBeforeHours(6),
  },
  {
    id: 'al-2',
    user_id: '44444444-4444-4444-4444-444444444445',
    user_role: 'OFFICE',
    action: 'APPROVE',
    application_id: 'LS-2026-00025',
    comment: 'Office MPP verified parent contact and approved travel. Forwarded to AO.',
    created_at: dateBeforeHours(12),
  },
  {
    id: 'al-3',
    user_id: '55555555-5555-5555-5555-555555555555',
    user_role: 'AO',
    action: 'APPROVE',
    application_id: 'LS-2026-00038',
    comment: 'Academic Officer approved attendance clearance. Forwarded to Hostel In-Charge.',
    created_at: dateBeforeHours(6),
  },
];

interface GlobalPortalState {
  profiles: UserProfile[];
  applications: LeaveApplication[];
  parentEmails: ParentEmail[];
  emailVerifications: EmailVerification[];
  gateRecords: GateRecord[];
  emailLogs: EmailLog[];
  auditLogs: AuditLog[];
}

const globalForPortal = global as unknown as { __PORTAL_STORE__?: GlobalPortalState };

function getPortalStore(): GlobalPortalState {
  if (!globalForPortal.__PORTAL_STORE__) {
    globalForPortal.__PORTAL_STORE__ = {
      profiles: [...SEED_PROFILES],
      applications: [...SEED_APPLICATIONS],
      parentEmails: [...SEED_PARENT_EMAILS],
      emailVerifications: [...SEED_EMAIL_VERIFICATIONS],
      gateRecords: [...SEED_GATE_RECORDS],
      emailLogs: [...SEED_EMAIL_LOGS],
      auditLogs: [...SEED_AUDIT_LOGS],
    };
  }
  return globalForPortal.__PORTAL_STORE__;
}

// ============================================================================
// PORTAL STORE REPOSITORY
// ============================================================================

export class PortalStore {
  static isSupabaseConfigured(): boolean {
    return Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    );
  }

  // Authentication
  static async authenticate(username: string, passwordAttempt: string): Promise<UserProfile | null> {
    const profiles = await this.getProfiles();
    const cleanUser = username.trim().toUpperCase();

    const user = profiles.find(
      (p) =>
        p.username.toUpperCase() === cleanUser ||
        (p.roll_number && p.roll_number.toUpperCase() === cleanUser) ||
        p.email.toLowerCase() === username.trim().toLowerCase() ||
        (cleanUser === '2025BSDSAI001' && (p.username === 'MBA2026001' || p.roll_number === 'MBA2026001')) ||
        (cleanUser === 'MBA2026001' && (p.username === '2025BSDSAI001' || p.roll_number === '2025BSDSAI001'))
    );

    if (!user) return null;

    // Check password
    if (user.password === passwordAttempt) return user;

    // Special allowance for student requested password options (Yadav@2007, 12345678, password123)
    if (
      user.role === 'STUDENT' &&
      (passwordAttempt === 'Yadav@2007' || passwordAttempt === '12345678' || passwordAttempt === 'password123')
    ) {
      return user;
    }

    return null;
  }

  // Profiles
  static async getProfiles(): Promise<UserProfile[]> {
    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: true });
        if (!error && data && data.length > 0) return data as UserProfile[];
      }
    }
    return getPortalStore().profiles;
  }

  static async getProfileById(id: string): Promise<UserProfile | null> {
    const profiles = await this.getProfiles();
    return profiles.find((p) => p.id === id) || null;
  }

  static async getProfileByUsername(username: string): Promise<UserProfile | null> {
    const profiles = await this.getProfiles();
    const cleanUser = username.trim().toUpperCase();
    return profiles.find((p) => p.username.toUpperCase() === cleanUser || p.roll_number?.toUpperCase() === cleanUser) || null;
  }

  static async updateProfile(id: string, updates: Partial<UserProfile>): Promise<UserProfile | null> {
    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        try {
          if (updates.password) {
            await supabase.auth.admin.updateUserById(id, { password: updates.password });
          }
        } catch (authErr) {
          console.warn('[SUPABASE AUTH UPDATE NOTIFICATION]', authErr);
        }
        const { data, error } = await supabase.from('profiles').update(updates).eq('id', id).select().single();
        if (!error && data) return data as UserProfile;
      }
    }
    const store = getPortalStore();
    const profile = store.profiles.find((p) => p.id === id);
    if (profile) {
      Object.assign(profile, updates, { updated_at: new Date().toISOString() });
      return profile;
    }
    return null;
  }

  static async createProfile(data: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>): Promise<UserProfile> {
    const nowIso = new Date().toISOString();
    const newProfile: UserProfile = {
      id: crypto.randomUUID(),
      ...data,
      created_at: nowIso,
      updated_at: nowIso,
    };

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        await supabase.from('profiles').insert([newProfile]);
      }
    }

    const store = getPortalStore();
    store.profiles.push(newProfile);
    return newProfile;
  }

  // Applications
  static async getApplications(filters?: {
    student_id?: string;
    status?: LeaveStatus;
    roll_number?: string;
    assigned_office?: 'DSAI' | 'MPP';
    batch?: BatchType;
  }): Promise<LeaveApplication[]> {
    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        let query = supabase.from('leave_applications').select('*').order('created_at', { ascending: false });
        if (filters?.student_id) query = query.eq('student_id', filters.student_id);
        if (filters?.status) query = query.eq('status', filters.status);
        if (filters?.roll_number) query = query.eq('roll_number', filters.roll_number);
        if (filters?.assigned_office) query = query.eq('assigned_office', filters.assigned_office);
        if (filters?.batch) query = query.eq('batch', filters.batch);
        const { data, error } = await query;
        if (!error && data) return data as LeaveApplication[];
      }
    }

    let list = [...getPortalStore().applications];
    if (filters?.student_id) {
      list = list.filter((a) => a.student_id === filters.student_id);
    }
    if (filters?.status) {
      list = list.filter((a) => a.status === filters.status);
    }
    if (filters?.roll_number) {
      list = list.filter((a) => a.roll_number.toLowerCase() === filters.roll_number?.toLowerCase());
    }
    if (filters?.assigned_office) {
      list = list.filter((a) => a.assigned_office === filters.assigned_office);
    }
    if (filters?.batch) {
      list = list.filter((a) => a.batch === filters.batch);
    }
    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  static async getApplicationById(applicationId: string): Promise<FullLeaveApplicationDetails | null> {
    const store = getPortalStore();
    let app: LeaveApplication | undefined;

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('leave_applications')
          .select('*')
          .or(`application_id.eq.${applicationId},id.eq.${applicationId}`)
          .single();
        if (!error && data) {
          app = data as LeaveApplication;
        }
      }
    }

    if (!app) {
      app = store.applications.find(
        (a) => a.application_id === applicationId || a.id === applicationId
      );
    }

    if (!app) return null;

    const parentEmail = store.parentEmails.find((e) => e.application_id === app?.application_id);
    const verification = store.emailVerifications.find((v) => v.application_id === app?.application_id);
    const gateRecords = store.gateRecords.filter((g) => g.application_id === app?.application_id);

    return {
      ...app,
      parent_email_record: parentEmail,
      email_verification: verification,
      gate_records: gateRecords,
    };
  }

  static async createApplication(input: CreateLeaveApplicationInput): Promise<LeaveApplication> {
    const store = getPortalStore();
    const count = store.applications.length + 1;
    const application_id = `LS-2026-${String(count).padStart(5, '0')}`;
    const nowIso = new Date().toISOString();

    // Determine assigned office based on batch
    const assigned_office: 'DSAI' | 'MPP' =
      input.batch.includes('DSAI') ? 'DSAI' : 'MPP';

    // Calculate dynamic leave duration
    let duration_days = input.duration_days;
    let duration_hours = input.duration_hours;
    if (duration_days === undefined || duration_hours === undefined) {
      const leaveTime = new Date(input.leaving_date).getTime();
      const returnTime = new Date(input.returning_date).getTime();
      if (!isNaN(leaveTime) && !isNaN(returnTime) && returnTime > leaveTime) {
        const diffHours = Math.round((returnTime - leaveTime) / (1000 * 60 * 60));
        duration_days = Math.floor(diffHours / 24);
        duration_hours = diffHours % 24;
      } else {
        duration_days = 0;
        duration_hours = 0;
      }
    }

    const newApp: LeaveApplication = {
      id: crypto.randomUUID(),
      application_id,
      student_id: input.student_id,
      student_name: input.student_name,
      roll_number: input.roll_number,
      student_phone: input.student_phone,
      batch: input.batch,
      assigned_office,
      parent_name: input.parent_name,
      parent_email: input.parent_email || DEFAULT_TEST_EMAIL,
      parent_phone: input.parent_phone,
      leaving_date: input.leaving_date,
      returning_date: input.returning_date,
      duration_days,
      duration_hours,
      destination: input.destination,
      reason: input.reason,
      misses_classes: input.misses_classes,
      classes_missed: input.classes_missed,
      status: 'OFFICE_VERIFICATION', // Starts directly in Office Review so parent email is completely optional!
      created_at: nowIso,
      updated_at: nowIso,
    };

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        const { data, error } = await supabase.from('leave_applications').insert([newApp]).select().single();
        if (!error && data) return data as LeaveApplication;
      }
    }

    store.applications.unshift(newApp);

    await this.logAudit({
      user_id: input.student_id,
      user_role: 'STUDENT',
      action: 'SUBMIT_APPLICATION',
      application_id,
      comment: `Leave application submitted for ${input.batch}. Automatically routed to Office ${assigned_office}.`,
    });

    return newApp;
  }

  static async updateApplicationStatus(
    applicationId: string,
    status: LeaveStatus,
    rejectionAuthority?: string,
    rejectionReason?: string
  ): Promise<LeaveApplication | null> {
    const nowIso = new Date().toISOString();

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        const updatePayload: Partial<LeaveApplication> = {
          status,
          updated_at: nowIso,
        };
        if (status === 'REJECTED') {
          updatePayload.rejection_authority = rejectionAuthority;
          updatePayload.rejection_reason = rejectionReason;
          updatePayload.rejected_at = nowIso;
        }
        const { data, error } = await supabase
          .from('leave_applications')
          .update(updatePayload)
          .eq('application_id', applicationId)
          .select()
          .single();
        if (!error && data) return data as LeaveApplication;
      }
    }

    const store = getPortalStore();
    const app = store.applications.find((a) => a.application_id === applicationId);
    if (!app) return null;

    app.status = status;
    app.updated_at = nowIso;

    if (status === 'REJECTED') {
      app.rejection_authority = rejectionAuthority;
      app.rejection_reason = rejectionReason;
      app.rejected_at = nowIso;
    }

    return app;
  }

  // Parent Email Inbound Storage
  static async saveParentEmail(email: Omit<ParentEmail, 'id' | 'received_at'>): Promise<ParentEmail> {
    const newRecord: ParentEmail = {
      id: crypto.randomUUID(),
      application_id: email.application_id,
      sender_email: email.sender_email,
      subject: email.subject,
      body_text: email.body_text,
      received_at: new Date().toISOString(),
    };

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        await supabase.from('parent_emails').insert([newRecord]);
      }
    }

    const store = getPortalStore();
    store.parentEmails.push(newRecord);
    return newRecord;
  }

  // AI Verification Storage
  static async saveEmailVerification(
    verification: Omit<EmailVerification, 'id' | 'created_at'>
  ): Promise<EmailVerification> {
    const newRecord: EmailVerification = {
      id: crypto.randomUUID(),
      application_id: verification.application_id,
      student_name_match: verification.student_name_match,
      leaving_date_match: verification.leaving_date_match,
      returning_date_match: verification.returning_date_match,
      overall_match: verification.overall_match,
      ai_extracted_data: verification.ai_extracted_data,
      created_at: new Date().toISOString(),
    };

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        await supabase.from('email_verifications').insert([newRecord]);
      }
    }

    const store = getPortalStore();
    const idx = store.emailVerifications.findIndex((v) => v.application_id === verification.application_id);
    if (idx >= 0) {
      store.emailVerifications[idx] = newRecord;
    } else {
      store.emailVerifications.push(newRecord);
    }

    return newRecord;
  }

  // Gate Records
  static async recordGatePass(
    applicationId: string,
    gateSecurityId: string,
    action: 'exit' | 'return',
    gateName: string = 'Main Gate',
    notes?: string
  ): Promise<GateRecord> {
    const nowIso = new Date().toISOString();
    const store = getPortalStore();
    const existing = store.gateRecords.find((g) => g.application_id === applicationId);

    if (existing && action === 'return') {
      existing.return_time = nowIso;
      if (notes) existing.notes = notes;
      return existing;
    }

    const newRecord: GateRecord = {
      id: crypto.randomUUID(),
      application_id: applicationId,
      gate_security_id: gateSecurityId,
      exit_time: action === 'exit' ? nowIso : undefined,
      return_time: action === 'return' ? nowIso : undefined,
      gate_name: gateName,
      notes,
      created_at: nowIso,
    };

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        await supabase.from('gate_records').insert([newRecord]);
      }
    }

    store.gateRecords.unshift(newRecord);
    return newRecord;
  }

  static async getGateRecords(applicationId?: string): Promise<GateRecord[]> {
    const store = getPortalStore();
    if (applicationId) {
      return store.gateRecords.filter((g) => g.application_id === applicationId);
    }
    return store.gateRecords;
  }

  // Email Logs
  static async logEmail(log: Omit<EmailLog, 'id' | 'sent_at'>): Promise<EmailLog> {
    const newRecord: EmailLog = {
      id: crypto.randomUUID(),
      ...log,
      sent_at: new Date().toISOString(),
    };

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        await supabase.from('email_logs').insert([newRecord]);
      }
    }

    const store = getPortalStore();
    store.emailLogs.unshift(newRecord);
    return newRecord;
  }

  static async getEmailLogs(): Promise<EmailLog[]> {
    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        const { data, error } = await supabase.from('email_logs').select('*').order('sent_at', { ascending: false });
        if (!error && data) return data as EmailLog[];
      }
    }
    return getPortalStore().emailLogs;
  }

  // Audit Logs
  static async logAudit(audit: Omit<AuditLog, 'id' | 'created_at'>): Promise<AuditLog> {
    const newRecord: AuditLog = {
      id: crypto.randomUUID(),
      ...audit,
      created_at: new Date().toISOString(),
    };

    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        await supabase.from('audit_logs').insert([newRecord]);
      }
    }

    const store = getPortalStore();
    store.auditLogs.unshift(newRecord);
    return newRecord;
  }

  static async getAuditLogs(): Promise<AuditLog[]> {
    if (this.isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false });
        if (!error && data) return data as AuditLog[];
      }
    }
    return getPortalStore().auditLogs;
  }
}
