import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'User ID and password are required' },
        { status: 400 }
      );
    }

    const user = await PortalStore.authenticate(username, password);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials. Please verify your User ID and password.' },
        { status: 401 }
      );
    }

    // Prepare safe user object (excluding plain password)
    const { password: _, ...safeUser } = user;

    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: safeUser,
    });

    // Set secure cookie for session
    response.cookies.set('iim_session', JSON.stringify(safeUser), {
      httpOnly: false, // accessible to client components for session sync
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Login failed';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
