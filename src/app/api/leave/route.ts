import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { CreateLeaveApplicationInput, LeaveStatus } from '@/lib/types';
import { sendTransactionalEmail, generateParentVerificationEmail } from '@/lib/email';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const student_id = searchParams.get('student_id') || undefined;
    const status = (searchParams.get('status') as LeaveStatus) || undefined;
    const roll_number = searchParams.get('roll_number') || undefined;
    const assigned_office = (searchParams.get('assigned_office') as 'DSAI' | 'MPP') || undefined;
    const batch = (searchParams.get('batch') as any) || undefined;

    const applications = await PortalStore.getApplications({
      student_id,
      status,
      roll_number,
      assigned_office,
      batch,
    });

    return NextResponse.json({ success: true, applications });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to fetch leave applications';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateLeaveApplicationInput;

    // Validation
    if (!body.student_id || !body.student_name || !body.roll_number) {
      return NextResponse.json(
        { success: false, error: 'Missing mandatory student identification fields' },
        { status: 400 }
      );
    }

    if (!body.leaving_date || !body.returning_date || !body.destination || !body.reason) {
      return NextResponse.json(
        { success: false, error: 'Missing mandatory leave dates, destination, or reason' },
        { status: 400 }
      );
    }

    const leavingDate = new Date(body.leaving_date);
    const returningDate = new Date(body.returning_date);

    if (isNaN(leavingDate.getTime()) || isNaN(returningDate.getTime())) {
      return NextResponse.json(
        { success: false, error: 'Invalid leave date format' },
        { status: 400 }
      );
    }

    if (returningDate <= leavingDate) {
      return NextResponse.json(
        { success: false, error: 'Returning date must be strictly after leaving date' },
        { status: 400 }
      );
    }

    const diffHours = Math.round((returningDate.getTime() - leavingDate.getTime()) / (1000 * 60 * 60));
    const duration_days = body.duration_days ?? Math.floor(diffHours / 24);
    const duration_hours = body.duration_hours ?? (diffHours % 24);

    const application = await PortalStore.createApplication({
      ...body,
      duration_days,
      duration_hours,
      parent_email: body.parent_email || 'bsdsai25alsriy@iimsambalpur.ac.in',
    });

    // Send transactional verification email to parent asynchronously
    const parentEmailContent = generateParentVerificationEmail(application);
    await sendTransactionalEmail({
      applicationId: application.application_id,
      recipient: application.parent_email,
      subject: parentEmailContent.subject,
      emailType: 'PARENT_VERIFICATION_REQUEST',
      htmlContent: parentEmailContent.html,
      textContent: parentEmailContent.text,
    });

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to create leave application';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
