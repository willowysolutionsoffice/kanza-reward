// ============================================
// middleware.ts (in root folder, same level as app/)
// ============================================
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  console.log('🔥 MIDDLEWARE RUNNING:', request.nextUrl.pathname);
  
  const { pathname } = request.nextUrl;

  // Public routes - login, register, forgot password, etc.
  const publicPaths = ['/login', '/register', '/forgot-password', '/verify-otp'];
  const isPublicPath = publicPaths.some(path => pathname === path || pathname.startsWith(path + '/'));

  if (isPublicPath) {
    console.log('✅ Public route - allowing access');
    return NextResponse.next();
  }

  // Get auth data from cookies
  const token = request.cookies.get('token')?.value;
  const userCookie = request.cookies.get('user')?.value;

  console.log('Auth check:', { pathname, hasToken: !!token, hasUser: !!userCookie });

  // Not logged in? Redirect to login
  if (!token || !userCookie) {
    console.log('❌ NO AUTH - Redirecting to /login');
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Parse user role
  let user;
  try {
    user = JSON.parse(decodeURIComponent(userCookie));
    console.log('👤 User role:', user.role, 'accessing:', pathname);
  } catch (e) {
    console.log('❌ Cookie parse failed');
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('token');
    response.cookies.delete('user');
    return response;
  }

  // === ROLE-BASED ACCESS CONTROL ===
  
  // Protect /vendor - only vendors allowed
  if (pathname.startsWith('/vendor')) {
    if (user.role !== 'vendor') {
      console.log('🚫 Not vendor - redirecting to', user.role === 'admin' ? '/dashboard' : '/login');
      return NextResponse.redirect(new URL(user.role === 'admin' ? '/dashboard' : '/login', request.url));
    }
  }

  // Protect /dashboard - only admins allowed
  if (pathname.startsWith('/dashboard')) {
    if (user.role !== 'admin') {
      console.log('🚫 Not admin - redirecting to', user.role === 'vendor' ? '/vendor' : '/login');
      return NextResponse.redirect(new URL(user.role === 'vendor' ? '/vendor' : '/login', request.url));
    }
  }

  console.log('✅ Access granted');
  return NextResponse.next();
}

// Match the actual URL paths (not the folder structure)
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/dashboard',
    '/vendor/:path*',
    '/vendor',
    '/profile/:path*',
    '/login',
    '/register',
    '/forgot-password',
    '/verify-otp',
  ],
};