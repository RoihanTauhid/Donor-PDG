import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Baca cookie
  const role = request.cookies.get('role')?.value; // 'admin', 'hospital', atau 'user'
  const token = request.cookies.get('token')?.value;

  const isAuthenticated = !!token && !!role;

  // Jika belum login tapi mencoba akses dashboard, admin, atau portal rumah sakit
  if (!isAuthenticated && (
    pathname.startsWith('/dashboard') || 
    pathname.startsWith('/hospital') ||
    (pathname.startsWith('/admin') && pathname !== '/admin/login')
  )) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Jika user sudah login
  if (isAuthenticated) {
    // 1. Mencegah akses ke halaman login / register / admin-login jika sudah login
    if (pathname.startsWith('/login') || pathname.startsWith('/register') || pathname === '/admin/login') {
      if (role === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      } else if (role === 'hospital') {
        return NextResponse.redirect(new URL('/hospital/dashboard', request.url));
      } else {
        return NextResponse.redirect(new URL('/dashboard/stok-darah', request.url));
      }
    }

    // 2. Proteksi Route Admin
    if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
      if (role !== 'admin') {
        if (role === 'hospital') {
          return NextResponse.redirect(new URL('/hospital/dashboard', request.url));
        }
        return NextResponse.redirect(new URL('/dashboard/stok-darah', request.url));
      }
    }

    // 3. Proteksi Route Portal Rumah Sakit
    if (pathname.startsWith('/hospital')) {
      if (role !== 'hospital' && role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard/stok-darah', request.url));
      }
    }

    // 4. Proteksi Route User Biasa
    if (pathname.startsWith('/dashboard') && !pathname.startsWith('/admin') && !pathname.startsWith('/hospital')) {
      if (role === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      } else if (role === 'hospital') {
        return NextResponse.redirect(new URL('/hospital/dashboard', request.url));
      }
    }
  }

  return NextResponse.next();
}

// Konfigurasi route mana saja yang akan dicek oleh middleware ini
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/hospital/:path*',
    '/login',
    '/register'
  ],
};
