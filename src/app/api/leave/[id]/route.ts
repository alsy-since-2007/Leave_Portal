import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { generateGatePassQRCode } from '@/lib/qr';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const applicationId = params.id;
    if (!applicationId) {
      return NextResponse.json({ success: false, error: 'Application ID is required' }, { status: 400 });
    }

    const application = await PortalStore.getApplicationById(applicationId);
    if (!application) {
      return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });
    }

    let qrCodeUrl: string | undefined;
    if (application.status === 'FINALLY_APPROVED') {
      try {
        const hostOrigin = _request.nextUrl.origin || _request.headers.get('origin') || undefined;
        qrCodeUrl = await generateGatePassQRCode(application, hostOrigin);
      } catch (err) {
        console.error('Failed to generate QR code for approved application:', err);
      }
    }

    return NextResponse.json({
      success: true,
      application: {
        ...application,
        qr_code_url: qrCodeUrl,
      },
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to fetch application details';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
