import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static files, api routes, public verification page, and public assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/verify') ||
    pathname.startsWith('/favicon.ico')
  ) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get('iim_session')?.value;
  let user: { role: string; id: string } | null = null;

  if (sessionCookie) {
    try {
      user = JSON.parse(sessionCookie);
    } catch {
      user = null;
    }
  }

  // If user is at /login
  if (pathname === '/login') {
    if (user) {
      // Redirect to their respective role dashboard
      switch (user.role) {
        case 'STUDENT':
          return NextResponse.redirect(new URL('/student', request.url));
        case 'OFFICE':
          return NextResponse.redirect(new URL('/office', request.url));
        case 'AO':
          return NextResponse.redirect(new URL('/ao', request.url));
        case 'HOSTEL_INCHARGE':
          return NextResponse.redirect(new URL('/hostel-incharge', request.url));
        case 'GATE':
          return NextResponse.redirect(new URL('/gate', request.url));
        case 'ADMIN':
          return NextResponse.redirect(new URL('/admin', request.url));
        default:
          return NextResponse.next();
      }
    }
    return NextResponse.next();
  }

  // If user is at root /
  if (pathname === '/') {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    switch (user.role) {
      case 'STUDENT':
        return NextResponse.redirect(new URL('/student', request.url));
      case 'OFFICE':
        return NextResponse.redirect(new URL('/office', request.url));
      case 'AO':
        return NextResponse.redirect(new URL('/ao', request.url));
      case 'HOSTEL_INCHARGE':
        return NextResponse.redirect(new URL('/hostel-incharge', request.url));
      case 'GATE':
        return NextResponse.redirect(new URL('/gate', request.url));
      case 'ADMIN':
        return NextResponse.redirect(new URL('/admin', request.url));
    }
  }

  // If not logged in, redirect to /login
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Strict RBAC route guards
  if (pathname.startsWith('/student') && user.role !== 'STUDENT') {
    return NextResponse.redirect(new URL('/', request.url));
  }
  if (pathname.startsWith('/office') && user.role !== 'OFFICE') {
    return NextResponse.redirect(new URL('/', request.url));
  }
  if (pathname.startsWith('/ao') && user.role !== 'AO') {
    return NextResponse.redirect(new URL('/', request.url));
  }
  if (pathname.startsWith('/hostel-incharge') && user.role !== 'HOSTEL_INCHARGE') {
    return NextResponse.redirect(new URL('/', request.url));
  }
  if (pathname.startsWith('/gate') && user.role !== 'GATE') {
    return NextResponse.redirect(new URL('/', request.url));
  }
  if (pathname.startsWith('/admin') && user.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
