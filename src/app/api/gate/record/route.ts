import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';

export async function POST(request: NextRequest) {
  try {
    const { application_id, action, gate_name, notes, gate_security_id } = (await request.json()) as {
      application_id: string;
      action: 'exit' | 'return';
      gate_name?: string;
      notes?: string;
      gate_security_id?: string;
    };

    if (!application_id || !action) {
      return NextResponse.json(
        { success: false, error: 'Application ID and action (exit | return) are required' },
        { status: 400 }
      );
    }

    const application = await PortalStore.getApplicationById(application_id);
    if (!application) {
      return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });
    }

    const record = await PortalStore.recordGatePass(
      application_id,
      gate_security_id || 'SEC-01',
      action,
      gate_name || 'Main Campus Gate',
      notes
    );

    // Audit log
    await PortalStore.logAudit({
      user_id: gate_security_id || 'GATE-OFFICER',
      user_role: 'GATE',
      action: action === 'exit' ? 'CAMPUS_EXIT_LOGGED' : 'CAMPUS_RETURN_LOGGED',
      application_id,
      comment: `Student ${application.student_name} (${application.roll_number}) ${
        action === 'exit' ? 'exited campus' : 'returned to campus'
      } through ${gate_name || 'Main Gate'}.${notes ? ` Note: ${notes}` : ''}`,
    });

    return NextResponse.json({
      success: true,
      message: `Campus ${action} recorded successfully`,
      record,
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to record gate transaction';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
