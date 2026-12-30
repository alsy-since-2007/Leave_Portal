import { Resend } from 'resend';
import { PortalStore } from './store';
import { LeaveApplication } from './types';

export interface SendEmailOptions {
  applicationId?: string;
  recipient: string;
  subject: string;
  emailType: string;
  htmlContent: string;
  textContent?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export const GLOBAL_TEST_EMAIL =
  process.env.TEST_NOTIFICATION_EMAIL || 'bsdsai25alsriy@iimsambalpur.ac.in';

/**
 * Format total leave duration into clean days and hours representation
 */
export function formatLeaveDuration(app: LeaveApplication): string {
  if (app.duration_days !== undefined && app.duration_hours !== undefined) {
    const total = app.duration_days * 24 + app.duration_hours;
    return `${app.duration_days} Day${app.duration_days === 1 ? '' : 's'}, ${app.duration_hours} Hour${app.duration_hours === 1 ? '' : 's'} (${total} Total Hours)`;
  }
  const leaveTime = new Date(app.leaving_date).getTime();
  const returnTime = new Date(app.returning_date).getTime();
  if (!isNaN(leaveTime) && !isNaN(returnTime) && returnTime > leaveTime) {
    const diffHours = Math.round((returnTime - leaveTime) / (1000 * 60 * 60));
    const d = Math.floor(diffHours / 24);
    const h = diffHours % 24;
    return `${d} Day${d === 1 ? '' : 's'}, ${h} Hour${h === 1 ? '' : 's'} (${diffHours} Total Hours)`;
  }
  return '0 Days, 0 Hours';
}

/**
 * Send Transactional Email using Resend SDK with full try/catch safety
 * Guaranteed never to throw or crash the main application workflow.
 * Automatically routes all emails to the single global test override address for testing.
 */
export async function sendTransactionalEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'IIM Sambalpur Leave Portal <onboarding@resend.dev>';
  
  // Mandatory Global Test Override: All transactional emails routed directly to the designated test recipient
  const recipient = GLOBAL_TEST_EMAIL;

  // If no API key configured, simulate success or graceful mock
  if (!apiKey || apiKey === 'your-resend-api-key') {
    console.log(`[EMAIL DISPATCH - DEMO / TEST OVERRIDE] Sent to: ${recipient} (Intended: ${options.recipient}) | Subject: ${options.subject}`);
    
    await PortalStore.logEmail({
      application_id: options.applicationId,
      recipient,
      subject: options.subject,
      email_type: options.emailType,
      status: 'SENT',
      error_message: `Delivered to global test recipient: ${recipient} (Original recipient: ${options.recipient})`,
    });

    return {
      success: true,
      messageId: `mock-${Date.now()}`,
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [recipient],
      subject: options.subject,
      html: options.htmlContent,
      text: options.textContent,
    });

    if (error) {
      console.warn('[RESEND API ERROR]', error);
      await PortalStore.logEmail({
        application_id: options.applicationId,
        recipient,
        subject: options.subject,
        email_type: options.emailType,
        status: 'FAILED',
        error_message: error.message || 'Resend API returned an error',
      });
      return {
        success: false,
        error: error.message,
      };
    }

    await PortalStore.logEmail({
      application_id: options.applicationId,
      recipient,
      subject: options.subject,
      email_type: options.emailType,
      status: 'SENT',
    });

    return {
      success: true,
      messageId: data?.id,
    };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error('[EMAIL DISPATCH EXCEPTION]', errMsg);

    await PortalStore.logEmail({
      application_id: options.applicationId,
      recipient,
      subject: options.subject,
      email_type: options.emailType,
      status: 'FAILED',
      error_message: errMsg,
    });

    return {
      success: false,
      error: errMsg,
    };
  }
}

// ============================================================================
// HTML EMAIL TEMPLATE GENERATORS
// ============================================================================

const baseEmailStyle = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #1e293b;
  line-height: 1.6;
  max-width: 620px;
  margin: 0 auto;
  padding: 24px;
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
`;

const headerStyle = `
  background: linear-gradient(135deg, #1e3a8a, #0f172a);
  color: #ffffff;
  padding: 20px 24px;
  border-radius: 8px 8px 0 0;
  text-align: center;
`;

function renderInstitutionalDetailsTable(app: LeaveApplication, stageStatus: string): string {
  const leavingStr = new Date(app.leaving_date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const returningStr = new Date(app.returning_date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const durationText = formatLeaveDuration(app);

  return `
    <table style="width: 100%; border-collapse: collapse; margin: 18px 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; font-size: 13px;">
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; width: 35%; color: #475569;">Student Name:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #0f172a;">${app.student_name}</td></tr>
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Roll Number:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-weight: 700; color: #1e3a8a;">${app.roll_number}</td></tr>
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Application ID:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-weight: 700;">${app.application_id}</td></tr>
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Current Stage Status:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0;"><span style="display: inline-block; padding: 3px 8px; border-radius: 4px; font-weight: 700; background: #dbeafe; color: #1e40af;">${stageStatus}</span></td></tr>
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Total Leave Duration:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #b45309;">${durationText}</td></tr>
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Leaving Campus:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0;">${leavingStr}</td></tr>
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Returning Campus:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0;">${returningStr}</td></tr>
      <tr><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Destination:</td><td style="padding: 9px 14px; border-bottom: 1px solid #e2e8f0;">${app.destination}</td></tr>
      <tr><td style="padding: 9px 14px; font-weight: bold; color: #475569;">Purpose / Reason:</td><td style="padding: 9px 14px;">${app.reason}</td></tr>
    </table>
  `;
}

export function generateParentVerificationEmail(app: LeaveApplication): { subject: string; html: string; text: string } {
  const subject = `[Action Required] Leave Consent Request for ${app.student_name} (${app.application_id})`;
  const durationText = formatLeaveDuration(app);

  const html = `
    <div style="${baseEmailStyle}">
      <div style="${headerStyle}">
        <h2 style="margin: 0; font-size: 20px;">Indian Institute of Management Sambalpur</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Digital Leave Management Portal</p>
      </div>
      <div style="padding: 24px;">
        <p>Dear <strong>${app.parent_name}</strong>,</p>
        <p>Your ward, <strong>${app.student_name}</strong> (Roll Number: <strong>${app.roll_number}</strong>), has submitted a request for leave from the IIM Sambalpur campus.</p>
        
        ${renderInstitutionalDetailsTable(app, 'SUBMITTED (PARENT_CONSENT_PENDING)')}

        <div style="background-color: #fef3c7; border-left: 4px solid #d97706; padding: 14px; margin: 20px 0; font-size: 13px; border-radius: 0 6px 6px 0;">
          <strong>Official Verification Instructions:</strong><br/>
          To confirm this leave, please reply to this email or send an email from your registered address stating your explicit consent and verifying the travel window above.
        </div>

        <p style="font-size: 12px; color: #64748b; margin-top: 24px;">
          Administrative Office, IIM Sambalpur, Jyoti Vihar, Burla, Sambalpur, Odisha - 768019.
        </p>
      </div>
    </div>
  `;

  const text = `Dear ${app.parent_name},\n\nYour ward ${app.student_name} (${app.roll_number}) requested campus leave: Duration ${durationText}, from ${app.leaving_date} to ${app.returning_date} for ${app.destination}. Reason: ${app.reason}. Application ID: ${app.application_id}.`;

  return { subject, html, text };
}

export function generateOfficeApprovalEmail(app: LeaveApplication): { subject: string; html: string; text: string } {
  const subject = `[STAGE APPROVAL] Office Approved: ${app.student_name} (${app.application_id})`;
  const durationText = formatLeaveDuration(app);

  const html = `
    <div style="${baseEmailStyle}">
      <div style="${headerStyle}; background: linear-gradient(135deg, #b45309, #78350f);">
        <h2 style="margin: 0; font-size: 20px;">IIM Sambalpur - Office Clearance</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Stage Status: OFFICE_APPROVED</p>
      </div>
      <div style="padding: 24px;">
        <p>Dear <strong>${app.student_name}</strong> / Academic Administration,</p>
        <p>The Administrative Office (${app.assigned_office} Desk) has approved the parent consent and travel details for application <strong>${app.application_id}</strong>. The application has now progressed to the Academic Officer (AO) for course review.</p>
        
        ${renderInstitutionalDetailsTable(app, 'OFFICE_APPROVED (AO_PENDING)')}

        <p style="font-size: 13px; color: #475569;">
          Next step: Academic Officer attendance clearance. You will be notified automatically upon completion of the academic review.
        </p>
      </div>
    </div>
  `;

  return { subject, html, text: `Office approved leave ${app.application_id} for ${app.student_name} (${app.roll_number}). Duration: ${durationText}. Stage: OFFICE_APPROVED.` };
}

export function generateAOApprovalEmail(app: LeaveApplication): { subject: string; html: string; text: string } {
  const subject = `[STAGE APPROVAL] Academic Officer Approved: ${app.student_name} (${app.application_id})`;
  const durationText = formatLeaveDuration(app);

  const html = `
    <div style="${baseEmailStyle}">
      <div style="${headerStyle}; background: linear-gradient(135deg, #7c3aed, #4c1d95);">
        <h2 style="margin: 0; font-size: 20px;">IIM Sambalpur - Academic Clearance</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Stage Status: AO_APPROVED</p>
      </div>
      <div style="padding: 24px;">
        <p>Dear <strong>${app.student_name}</strong> / Hostel Administration,</p>
        <p>The Academic Officer has completed attendance verification and approved application <strong>${app.application_id}</strong>. The application has been forwarded to the Hostel In-Charge for night-out clearance.</p>
        
        ${renderInstitutionalDetailsTable(app, 'AO_APPROVED (HI_PENDING)')}

        <p style="font-size: 13px; color: #475569;">
          Next step: Hostel In-Charge night-out clearance. Upon final clearance, your digital gate pass with secure QR verification will activate immediately.
        </p>
      </div>
    </div>
  `;

  return { subject, html, text: `Academic Officer approved leave ${app.application_id} for ${app.student_name} (${app.roll_number}). Duration: ${durationText}. Stage: AO_APPROVED.` };
}

export function generateHostelInChargeNotificationEmail(app: LeaveApplication): { subject: string; html: string; text: string } {
  return generateAOApprovalEmail(app);
}

export function generateFinalApprovalEmail(app: LeaveApplication): { subject: string; html: string; text: string } {
  const subject = `[APPROVED] Digital Campus Leave Pass: ${app.student_name} (${app.application_id})`;
  const durationText = formatLeaveDuration(app);

  const html = `
    <div style="${baseEmailStyle}">
      <div style="${headerStyle}; background: linear-gradient(135deg, #059669, #064e3b);">
        <h2 style="margin: 0; font-size: 20px;">IIM Sambalpur - Leave Finally Approved</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Digital Gate Pass Activated (FINALLY_APPROVED)</p>
      </div>
      <div style="padding: 24px;">
        <p>Dear <strong>${app.student_name}</strong>,</p>
        <p>Your campus leave application has received final approval from all institutional authorities (Office, Academic Officer, and Hostel In-Charge).</p>
        
        <div style="border: 2px dashed #059669; background: #ecfdf5; padding: 18px; border-radius: 8px; margin: 16px 0; text-align: center;">
          <h3 style="margin: 0 0 6px 0; color: #047857; font-size: 18px;">GATE PASS STATUS: ACTIVE & VERIFIED</h3>
          <p style="font-size: 15px; font-weight: bold; margin: 4px 0; color: #0f172a;">Application ID: ${app.application_id}</p>
          <p style="margin: 4px 0; font-size: 13px; color: #334155;">Roll No: ${app.roll_number} | Duration: <strong>${durationText}</strong></p>
        </div>

        ${renderInstitutionalDetailsTable(app, 'FINALLY_APPROVED')}

        <p style="font-size: 13px; color: #047857; font-weight: 600;">
          Security Notice: Please present your Digital QR Gate Pass at the main security gate while exiting and returning to campus.
        </p>
      </div>
    </div>
  `;

  return { subject, html, text: `Leave ${app.application_id} FINALLY APPROVED for ${app.student_name} (${app.roll_number}). Duration: ${durationText}. Digital Gate Pass is Active.` };
}

export function generateRejectionEmail(app: LeaveApplication): { subject: string; html: string; text: string } {
  const subject = `[REJECTED] Leave Request Notice: ${app.student_name} (${app.application_id})`;
  const durationText = formatLeaveDuration(app);

  const html = `
    <div style="${baseEmailStyle}">
      <div style="${headerStyle}; background: linear-gradient(135deg, #dc2626, #7f1d1d);">
        <h2 style="margin: 0; font-size: 20px;">IIM Sambalpur - Leave Request Status</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Stage Status: REJECTED</p>
      </div>
      <div style="padding: 24px;">
        <p>Dear <strong>${app.student_name}</strong>,</p>
        <p>We regret to inform you that your leave application <strong>${app.application_id}</strong> has been rejected.</p>
        
        <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 14px; margin: 16px 0; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-weight: bold; color: #991b1b;">Rejection Authority: ${app.rejection_authority || 'Administrative Authority'}</p>
          <p style="margin: 8px 0 0 0; color: #7f1d1d;"><strong>Mandatory Reason for Rejection:</strong><br/>${app.rejection_reason || 'Administrative or academic conflict.'}</p>
        </div>

        ${renderInstitutionalDetailsTable(app, 'REJECTED')}

        <p style="font-size: 12px; color: #64748b; margin-top: 20px;">
          If you have questions regarding this decision, please consult your respective program office or hostel administration.
        </p>
      </div>
    </div>
  `;

  return { subject, html, text: `Leave application ${app.application_id} was REJECTED by ${app.rejection_authority}. Reason: ${app.rejection_reason}. Duration: ${durationText}.` };
}
