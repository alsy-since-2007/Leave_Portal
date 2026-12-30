import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { verifyParentEmailWithAI } from '@/lib/ai-verifier';

interface InboundEmailPayload {
  sender: string;
  subject: string;
  body: string;
  application_id?: string;
  roll_number?: string;
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as InboundEmailPayload;

    if (!payload.sender || !payload.body) {
      return NextResponse.json(
        { success: false, error: 'Sender email and message body are required' },
        { status: 400 }
      );
    }

    // 1. Resolve application by explicit application_id, or search in subject/body, or by roll number or parent email
    let targetApp = null;

    if (payload.application_id) {
      targetApp = await PortalStore.getApplicationById(payload.application_id);
    }

    if (!targetApp) {
      // Check for application ID pattern in subject or body (e.g. LS-2026-XXXXX)
      const textToScan = `${payload.subject} ${payload.body}`;
      const appIdMatch = textToScan.match(/LS-\d{4}-\d{5}/i);

      if (appIdMatch) {
        targetApp = await PortalStore.getApplicationById(appIdMatch[0].toUpperCase());
      }
    }

    if (!targetApp) {
      // Check for Roll Number (e.g. MBA2026001)
      const textToScan = `${payload.subject} ${payload.body}`;
      const rollMatch = payload.roll_number || textToScan.match(/\b(MBA\d{7}|MBA\d{4})\b/i)?.[0];

      if (rollMatch) {
        const apps = await PortalStore.getApplications({ roll_number: rollMatch.toUpperCase() });
        // Prioritize application in PARENT_EMAIL_PENDING
        targetApp = apps.find((a) => a.status === 'PARENT_EMAIL_PENDING') || apps[0] || null;
      }
    }

    if (!targetApp) {
      // Check by parent email match
      const allApps = await PortalStore.getApplications();
      targetApp = allApps.find(
        (a) =>
          a.parent_email.toLowerCase() === payload.sender.toLowerCase() &&
          a.status === 'PARENT_EMAIL_PENDING'
      ) || null;
    }

    if (!targetApp) {
      return NextResponse.json(
        {
          success: false,
          error: 'No matching pending leave application found for this parent email or roll number',
        },
        { status: 404 }
      );
    }

    // 2. Save parent email to database
    const savedEmail = await PortalStore.saveParentEmail({
      application_id: targetApp.application_id,
      sender_email: payload.sender,
      subject: payload.subject || 'Parent Consent for Leave',
      body_text: payload.body,
    });

    // 3. Trigger Google Gemini AI comparison
    const aiResult = await verifyParentEmailWithAI(
      payload.subject || 'Parent Consent',
      payload.body,
      targetApp
    );

    // 4. Save verification results
    const savedVerification = await PortalStore.saveEmailVerification({
      application_id: targetApp.application_id,
      student_name_match: aiResult.student_name_match,
      leaving_date_match: aiResult.leaving_date_match,
      returning_date_match: aiResult.returning_date_match,
      overall_match: aiResult.overall_match,
      ai_extracted_data: aiResult.ai_extracted_data,
    });

    // 5. Transition application status: PARENT_EMAIL_PENDING -> OFFICE_VERIFICATION
    const updatedApp = await PortalStore.updateApplicationStatus(
      targetApp.application_id,
      'OFFICE_VERIFICATION'
    );

    // 6. Audit log
    await PortalStore.logAudit({
      user_id: 'SYSTEM',
      user_role: 'AI_AGENT',
      action: 'AI_EMAIL_VERIFICATION',
      application_id: targetApp.application_id,
      comment: `Inbound parent email received from ${payload.sender}. Gemini AI Extraction completed (Overall Match: ${
        aiResult.overall_match ? 'YES' : 'NO'
      }). Status transitioned to OFFICE_VERIFICATION.`,
    });

    return NextResponse.json({
      success: true,
      message: 'Parent email processed and AI verification completed successfully',
      application_id: targetApp.application_id,
      status: updatedApp?.status,
      email: savedEmail,
      verification: savedVerification,
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to process incoming email webhook';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
