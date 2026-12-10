import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('hotel_saas_session');
  const isAuthenticated = !!sessionCookie?.value;

  // Protected paths
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isSuperAdminDashboard = pathname === '/super-admin' || pathname.startsWith('/super-admin/dashboard');

  // Login pages
  const isLoginPage = pathname === '/login';
  const isSuperAdminLogin = pathname === '/super-admin/login';

  // If user has no session and tries to access protected routes
  if (!isAuthenticated) {
    if (isDashboardRoute) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (isSuperAdminDashboard) {
      return NextResponse.redirect(new URL('/super-admin/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/super-admin/:path*',
    '/login',
  ],
};
