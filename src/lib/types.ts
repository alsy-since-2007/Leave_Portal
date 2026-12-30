// ============================================================================
// IIM Sambalpur Leave Management Portal - Type Definitions
// ============================================================================

export type UserRole = 'STUDENT' | 'OFFICE' | 'AO' | 'HOSTEL_INCHARGE' | 'GATE' | 'ADMIN';

export type BatchType = 'BS - DSAI 1' | 'BS - DSAI 2' | 'BS - MPP 1' | 'BS - MPP 2';

export type OfficeDepartment = 'DSAI' | 'MPP' | 'ALL';

export type LeaveStatus =
  | 'SUBMITTED'
  | 'PARENT_EMAIL_PENDING'
  | 'OFFICE_VERIFICATION'
  | 'OFFICE_APPROVED'
  | 'AO_PENDING'
  | 'AO_APPROVED'
  | 'HOSTEL_INCHARGE_PENDING'
  | 'HI_PENDING'
  | 'HI_APPROVED'
  | 'FINALLY_APPROVED'
  | 'REJECTED'
  | 'EXPIRED';

export interface UserProfile {
  id: string;
  username: string; // e.g. '2025BSDSAI001', 'BSOFFICEDSAI'
  password?: string;
  email: string;
  full_name: string;
  role: UserRole;
  batch?: BatchType;
  office_department?: OfficeDepartment;
  department?: OfficeDepartment;
  phone_number?: string;
  roll_number?: string;
  programme?: string;
  year?: number;
  parent_name?: string;
  parent_email?: string;
  parent_phone?: string;
  created_at?: string;
  updated_at?: string;
}

export interface MissedClass {
  course_name: string;
  date: string;
  time: string;
}

export interface LeaveApplication {
  id: string;
  application_id: string; // e.g. 'LS-2026-00001'
  student_id: string;
  student_name: string;
  roll_number: string;
  student_phone: string;
  batch: BatchType;
  assigned_office: 'DSAI' | 'MPP';
  parent_name: string;
  parent_email: string;
  parent_phone: string;
  leaving_date: string;
  returning_date: string;
  duration_days?: number;
  duration_hours?: number;
  destination: string;
  reason: string;
  misses_classes: boolean;
  classes_missed: MissedClass[];
  status: LeaveStatus;
  rejection_authority?: string;
  rejection_reason?: string;
  rejected_at?: string;
  office_approval_at?: string;
  ao_approval_at?: string;
  hi_approval_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ParentEmail {
  id: string;
  application_id: string;
  sender_email: string;
  subject: string;
  body_text: string;
  received_at: string;
}

export interface AIExtractedEmailData {
  parentName: string;
  studentName: string;
  rollNumber: string;
  leavingDate: string; // YYYY-MM-DD
  returningDate: string; // YYYY-MM-DD
  hasExplicitConsent: boolean;
  confidenceScore?: number;
  notes?: string;
}

export interface EmailVerification {
  id: string;
  application_id: string;
  student_name_match: boolean;
  leaving_date_match: boolean;
  returning_date_match: boolean;
  overall_match: boolean;
  ai_extracted_data: AIExtractedEmailData;
  created_at: string;
}

export interface GateRecord {
  id: string;
  application_id: string;
  gate_security_id?: string;
  exit_time?: string;
  return_time?: string;
  gate_name: string;
  notes?: string;
  created_at: string;
}

export interface EmailLog {
  id: string;
  application_id?: string;
  recipient: string;
  subject: string;
  email_type: string;
  status: 'SENT' | 'FAILED';
  error_message?: string;
  sent_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  user_role: string;
  action: string;
  application_id?: string;
  comment?: string;
  created_at: string;
}

export interface FullLeaveApplicationDetails extends LeaveApplication {
  parent_email_record?: ParentEmail;
  email_verification?: EmailVerification;
  gate_records?: GateRecord[];
  qr_code_url?: string;
}

export interface CreateLeaveApplicationInput {
  student_id: string;
  student_name: string;
  roll_number: string;
  student_phone: string;
  batch: BatchType;
  parent_name: string;
  parent_email?: string;
  parent_phone: string;
  leaving_date: string;
  returning_date: string;
  duration_days?: number;
  duration_hours?: number;
  destination: string;
  reason: string;
  misses_classes: boolean;
  classes_missed: MissedClass[];
}

export interface GatePassPayload {
  application_id: string;
  student_name: string;
  roll_number: string;
  batch: string;
  leaving_date: string;
  returning_date: string;
  status: LeaveStatus;
  issued_at: string;
  destination: string;
}
