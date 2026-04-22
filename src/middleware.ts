import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATH = '/';
const PUBLIC_AUTH_PAGES = ['/login', '/register', '/reset-password'];
const PUBLIC_API = ['/api/auth', '/api/health'];

function isPublicApi(pathname: string) {
  return PUBLIC_API.some(route => pathname.startsWith(route));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname === PUBLIC_PATH ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname === '/favicon.ico' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  if (isPublicApi(pathname)) {
    return NextResponse.next();
  }

  if (PUBLIC_AUTH_PAGES.includes(pathname)) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get('authorization');
  const supabaseToken = request.cookies.get('sb-access-token')?.value;

  if (!authHeader && !supabaseToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};