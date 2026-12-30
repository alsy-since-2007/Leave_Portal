import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { FullLeaveApplicationDetails } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { query } = (await request.json()) as { query?: string };

    if (!query || !query.trim()) {
      return NextResponse.json({ success: false, error: 'Scan input or application query is required' }, { status: 400 });
    }

    const trimmed = query.trim();
    let targetAppId: string | null = null;

    // 1. Check if query is JSON string from QR code
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.application_id) {
          targetAppId = parsed.application_id;
        }
      } catch {
        // Not valid JSON, continue with normal string matching
      }
    }

    // 2. Check if query contains an application ID pattern (e.g. LS-2026-00004 or inside URL like /gate?query=LS-2026-00004)
    if (!targetAppId) {
      const matchAppId = trimmed.match(/LS-\d{4}-\d{5}/i);
      if (matchAppId) {
        targetAppId = matchAppId[0].toUpperCase();
      }
    }

    let application: FullLeaveApplicationDetails | null = null;

    // 3. Look up by application ID if found
    if (targetAppId) {
      application = await PortalStore.getApplicationById(targetAppId);
    }

    // 4. Try direct application ID lookup if not matched yet
    if (!application) {
      application = await PortalStore.getApplicationById(trimmed.toUpperCase());
    }

    // 5. Look up by student Roll Number (e.g. 2025BSDSAI001, 2025BSMPP001, MBA...)
    if (!application) {
      const allApps = await PortalStore.getApplications();
      const byRoll = allApps.filter(
        (a) => a.roll_number.toLowerCase() === trimmed.toLowerCase()
      );
      if (byRoll.length > 0) {
        // Prioritize approved active pass, else latest application
        const activeApproved = byRoll.find((a) => a.status === 'FINALLY_APPROVED');
        const chosen = activeApproved || byRoll[0];
        application = await PortalStore.getApplicationById(chosen.application_id);
      }
    }

    // 6. Look up by student Name
    if (!application) {
      const allApps = await PortalStore.getApplications();
      const byName = allApps.filter(
        (a) => a.student_name.toLowerCase().includes(trimmed.toLowerCase())
      );
      if (byName.length > 0) {
        const activeApproved = byName.find((a) => a.status === 'FINALLY_APPROVED');
        const chosen = activeApproved || byName[0];
        application = await PortalStore.getApplicationById(chosen.application_id);
      }
    }

    if (!application) {
      return NextResponse.json({
        success: false,
        isValid: false,
        error: `No campus leave record found for '${query}'. Please verify the student roll number or pass ID.`,
      }, { status: 404 });
    }

    const now = new Date();
    const leavingDate = new Date(application.leaving_date);
    const returningDate = new Date(application.returning_date);

    const isApproved = application.status === 'FINALLY_APPROVED';
    const isExpired = now.getTime() > returningDate.getTime();
    const isPremature = now.getTime() < leavingDate.getTime() - 4 * 3600000; // allow exit up to 4 hrs early

    let isValid = false;
    let reasonMessage = '';

    if (!isApproved) {
      isValid = false;
      const statusFormatted = application.status.replace(/_/g, ' ');
      reasonMessage = `Pass is NOT approved. Current Status: ${statusFormatted} (Requires final hostel clearance)`;
    } else if (isExpired) {
      isValid = false;
      reasonMessage = `Pass EXPIRED on ${returningDate.toLocaleString('en-IN')}`;
    } else {
      isValid = true;
      reasonMessage = `VALID LEAVE PASS. Authorized until ${returningDate.toLocaleString('en-IN')}`;
    }

    const gateRecords = await PortalStore.getGateRecords(application.application_id);

    return NextResponse.json({
      success: true,
      isValid,
      canExit: isValid,
      reasonMessage,
      isExpired,
      isApproved,
      isPremature,
      application,
      gateRecords,
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Gate verification failed';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
