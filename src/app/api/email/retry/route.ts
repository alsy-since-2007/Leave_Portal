import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { sendTransactionalEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { log_id, recipient, subject, email_type, application_id } = (await request.json()) as {
      log_id?: string;
      recipient: string;
      subject: string;
      email_type: string;
      application_id?: string;
    };

    if (!recipient || !subject) {
      return NextResponse.json({ success: false, error: 'Recipient and subject are required' }, { status: 400 });
    }

    const res = await sendTransactionalEmail({
      applicationId: application_id,
      recipient,
      subject,
      emailType: email_type || 'RETRY_EMAIL',
      htmlContent: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
          <h2 style="color: #1e3a8a;">IIM Sambalpur Leave Management Notification (Resent)</h2>
          <p>This is a resent notification regarding leave application ${application_id || 'N/A'}.</p>
          <p>Subject: <strong>${subject}</strong></p>
        </div>
      `,
      textContent: `IIM Sambalpur Leave Notification resent for ${application_id || 'N/A'}: ${subject}`,
    });

    if (log_id) {
      await PortalStore.logAudit({
        user_id: 'ADMIN',
        user_role: 'ADMIN',
        action: 'EMAIL_RETRY',
        application_id,
        comment: `Administrator re-triggered email dispatch to ${recipient} (Result: ${res.success ? 'SUCCESS' : 'FAILED'}).`,
      });
    }

    return NextResponse.json({
      success: res.success,
      message: res.success ? 'Email retry succeeded' : `Email retry failed: ${res.error}`,
      error: res.error,
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Email retry failed';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}

export async function GET() {
  try {
    const logs = await PortalStore.getEmailLogs();
    return NextResponse.json({ success: true, logs });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to fetch email logs';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
