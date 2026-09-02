import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATH = '/';
const PUBLIC_AUTH_PAGES = ['/login', '/register', '/reset-password'];
const PUBLIC_CONTENT_PAGES = ['/privacy', '/terms', '/security', '/guide'];
const PUBLIC_API = ['/api/auth', '/api/health', '/api/scan'];

const RATE_LIMIT = 60;
const RATE_WINDOW = 60_000;
const rateStore = new Map<string, { count: number; resetAt: number }>();

function isPublicApi(pathname: string) {
  return PUBLIC_API.some(route => pathname.startsWith(route));
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateStore.get(ip);
  if (!entry || now > entry.resetAt) {
    rateStore.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  entry.count++;
  return entry.count <= RATE_LIMIT;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '127.0.0.1';

  if (!checkRateLimit(ip)) {
    return new NextResponse(
      JSON.stringify({ error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests. Try again later.' } }),
      { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '60' } }
    );
  }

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

  if (PUBLIC_AUTH_PAGES.includes(pathname) || PUBLIC_CONTENT_PAGES.includes(pathname)) {
    return NextResponse.next();
  }

  // ponytail: presence check only — real token validation happens in getAuthUser per API route
  if (!request.cookies.get('sadhan_token')?.value) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};