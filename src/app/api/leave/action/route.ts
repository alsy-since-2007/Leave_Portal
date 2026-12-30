import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { UserRole, LeaveStatus } from '@/lib/types';
import {
  sendTransactionalEmail,
  generateOfficeApprovalEmail,
  generateAOApprovalEmail,
  generateFinalApprovalEmail,
  generateRejectionEmail,
  GLOBAL_TEST_EMAIL,
} from '@/lib/email';

interface ActionPayload {
  application_id: string;
  action: 'APPROVE' | 'REJECT';
  user_role: UserRole;
  user_id?: string;
  user_name?: string;
  rejection_reason?: string;
  comments?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ActionPayload;

    const { application_id, action, user_role, user_id, rejection_reason, comments } = body;

    if (!application_id || !action || !user_role) {
      return NextResponse.json(
        { success: false, error: 'Missing application_id, action, or user_role' },
        { status: 400 }
      );
    }

    // Role eligibility check
    const allowedRoles: UserRole[] = ['OFFICE', 'AO', 'HOSTEL_INCHARGE', 'ADMIN'];
    if (!allowedRoles.includes(user_role)) {
      return NextResponse.json(
        { success: false, error: `Role ${user_role} is not authorized to approve or reject leave applications` },
        { status: 403 }
      );
    }

    const application = await PortalStore.getApplicationById(application_id);
    if (!application) {
      return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });
    }

    // Handle REJECTION
    if (action === 'REJECT') {
      if (!rejection_reason || rejection_reason.trim().length < 5) {
        return NextResponse.json(
          { success: false, error: 'Mandatory rejection reason (at least 5 characters) is required' },
          { status: 400 }
        );
      }

      const updated = await PortalStore.updateApplicationStatus(
        application_id,
        'REJECTED',
        user_role,
        rejection_reason.trim()
      );

      // Audit Log
      await PortalStore.logAudit({
        user_id: user_id || user_role,
        user_role,
        action: 'REJECT',
        application_id,
        comment: `Rejected by ${user_role}. Reason: ${rejection_reason}`,
      });

      // Send Instant Rejection email notification
      if (updated) {
        const emailTemplate = generateRejectionEmail(updated);
        await sendTransactionalEmail({
          applicationId: application_id,
          recipient: GLOBAL_TEST_EMAIL,
          subject: emailTemplate.subject,
          emailType: 'REJECTION_NOTICE',
          htmlContent: emailTemplate.html,
          textContent: emailTemplate.text,
        });
      }

      return NextResponse.json({
        success: true,
        message: 'Application rejected successfully',
        application: updated,
      });
    }

    // Handle APPROVALS
    let nextStatus: LeaveStatus;
    let emailSubject = '';
    let emailHtml = '';
    let emailText = '';
    let emailType = '';

    if (
      user_role === 'OFFICE' ||
      (user_role === 'ADMIN' && (application.status === 'OFFICE_VERIFICATION' || application.status === 'PARENT_EMAIL_PENDING' || application.status === 'SUBMITTED'))
    ) {
      nextStatus = 'AO_PENDING';
      const template = generateOfficeApprovalEmail(application);
      emailSubject = template.subject;
      emailHtml = template.html;
      emailText = template.text;
      emailType = 'OFFICE_APPROVED';
    } else if (user_role === 'AO' || (user_role === 'ADMIN' && application.status === 'AO_PENDING')) {
      nextStatus = 'HI_PENDING';
      const template = generateAOApprovalEmail(application);
      emailSubject = template.subject;
      emailHtml = template.html;
      emailText = template.text;
      emailType = 'AO_APPROVED';
    } else if (
      user_role === 'HOSTEL_INCHARGE' ||
      (user_role === 'ADMIN' && (application.status === 'HI_PENDING' || application.status === 'HOSTEL_INCHARGE_PENDING'))
    ) {
      nextStatus = 'FINALLY_APPROVED';
      const template = generateFinalApprovalEmail(application);
      emailSubject = template.subject;
      emailHtml = template.html;
      emailText = template.text;
      emailType = 'FINALLY_APPROVED';
    } else {
      return NextResponse.json(
        {
          success: false,
          error: `Current application status is '${application.status}'. Role '${user_role}' cannot approve at this stage.`,
        },
        { status: 400 }
      );
    }

    const updated = await PortalStore.updateApplicationStatus(application_id, nextStatus);

    // Audit log
    await PortalStore.logAudit({
      user_id: user_id || user_role,
      user_role,
      action: 'APPROVE',
      application_id,
      comment: `Approved by ${user_role}. Advanced to ${nextStatus}.${comments ? ` Comment: ${comments}` : ''}`,
    });

    // Send transactional notification email for this approval stage
    await sendTransactionalEmail({
      applicationId: application_id,
      recipient: GLOBAL_TEST_EMAIL,
      subject: emailSubject,
      emailType,
      htmlContent: emailHtml,
      textContent: emailText,
    });

    return NextResponse.json({
      success: true,
      message: `Application advanced to ${nextStatus}`,
      application: updated,
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to process leave action';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
