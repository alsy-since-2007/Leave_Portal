import { NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';

export async function GET() {
  try {
    const logs = await PortalStore.getAuditLogs();
    return NextResponse.json({ success: true, logs });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to fetch audit logs';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
