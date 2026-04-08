import { NextRequest, NextResponse } from 'next/server';
// import { rateLimit } from './lib/security/rate-limit';

export async function middleware(request: NextRequest) {
  // const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() 
  //   ?? request.headers.get('x-real-ip') 
  //   ?? 'unknown';

  const path = request.nextUrl.pathname;

  // if (path.startsWith('/api/')) {
  //   const action = path.includes('/upload') ? 'upload' : 'api';
  //   const { allowed, remaining } = rateLimit(ip, action);

  //   if (!allowed) {
  //     return new NextResponse('Rate limit exceeded', {
  //       status: 429,
  //       headers: {
  //         'X-RateLimit-Remaining': '0',
  //         'Retry-After': '60',
  //       },
  //     });
  //   }

  //   const response = NextResponse.next();
  //   response.headers.set('X-RateLimit-Remaining', String(remaining));
  //   return response;
  // }

  const response = NextResponse.next();

  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
  );

  return response;
}

export const config = {
  matcher: [
    '/api/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};