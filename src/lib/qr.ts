import QRCode from 'qrcode';
import { LeaveApplication } from './types';

export function getGatePassVerificationUrl(applicationId: string, hostOrigin?: string): string {
  const baseUrl = hostOrigin || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return `${baseUrl.replace(/\/$/, '')}/verify?id=${encodeURIComponent(applicationId)}`;
}

export async function generateGatePassQRCode(app: LeaveApplication, hostOrigin?: string): Promise<string> {
  // Generate public institutional verification link for seamless mobile phone and gate scanner scanning
  const verifyUrl = getGatePassVerificationUrl(app.application_id, hostOrigin);

  try {
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: 'H', // High error correction for reliable scanning on mobile & physical printouts
      margin: 2,
      scale: 10,
      color: {
        dark: '#0f172a', // High-contrast Slate-900 / Navy for 100% optical readability across all scanners
        light: '#ffffff',
      },
    });
    return qrDataUrl;
  } catch (err) {
    console.error('QR code generation failed:', err);
    throw new Error('Failed to generate gate pass QR code');
  }
}
