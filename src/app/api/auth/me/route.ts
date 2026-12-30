import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';

export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('iim_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const parsed = JSON.parse(sessionCookie);
    const user = await PortalStore.getProfileById(parsed.id);

    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const { password: _, ...safeUser } = user;
    return NextResponse.json({ authenticated: true, user: safeUser });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
