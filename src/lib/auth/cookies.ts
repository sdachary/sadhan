import { NextResponse } from 'next/server';

export function setAuthCookies(
  response: NextResponse,
  token: string,
  user: { id: string; email?: string; name?: string },
  secure: boolean
) {
  response.cookies.set('sadhan_token', token, {
    path: '/',
    maxAge: 7 * 86400,
    httpOnly: true,
    sameSite: 'lax',
    secure,
  });
  // Non-HttpOnly indicator the client can read to know auth state.
  response.cookies.set('sadhan_user', Buffer.from(JSON.stringify(user)).toString('base64'), {
    path: '/',
    maxAge: 7 * 86400,
    sameSite: 'lax',
    secure,
  });
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set('sadhan_token', '', { path: '/', expires: new Date(0) });
  response.cookies.set('sadhan_user', '', { path: '/', expires: new Date(0) });
}
