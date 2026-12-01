/**
 * Sadhan — Cloudflare Pages Functions
 * Same-origin proxy: /api/* → Next.js API backend (oradb :4002 via nginx).
 * Local auth routes at /api/auth/* handle auth directly (Better-Auth decommissioned 2026-12-01).
 * Non-API paths fall through to the SPA.
 */

const ORADB_FALLBACK = 'https://api.vayalabs.in'
const API_FALLBACK = 'https://api-sadhan.vayalabs.in'

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

function cookiesFrom(res) {
  const setCookies = res.headers.getSetCookie?.() ?? [res.headers.get('set-cookie')]
  return setCookies.filter(Boolean)
}

function preflightResponse(allowOrigin) {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': allowOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
      ...securityHeaders,
    },
  })
}

async function proxyApi(request, reqPath, url, env, allowOrigin, rid) {
  try {
    const API_ORIGIN = env.API_URL || API_FALLBACK
    const proxyUrl = `${API_ORIGIN}${reqPath}${url.search}`

    const modifiedHeaders = new Headers(request.headers)
    modifiedHeaders.delete('host')

    const response = await fetch(proxyUrl, {
      method: request.method,
      headers: modifiedHeaders,
      body: request.method === 'GET' || request.method === 'HEAD' ? null : await request.arrayBuffer(),
      redirect: 'manual',
    })

    const headers = new Headers(response.headers)
    headers.delete('set-cookie')
    headers.set('Access-Control-Allow-Origin', allowOrigin)
    headers.set('Vary', 'Origin')
    headers.set('X-Request-Id', rid)
    cookiesFrom(response).forEach((c) => headers.append('Set-Cookie', c))

    return new Response(response.body, { status: response.status, headers })
  } catch {
    return new Response(
      JSON.stringify({ error: 'API server unreachable', meta: { request_id: rid, timestamp: new Date().toISOString() } }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': allowOrigin, ...securityHeaders },
      },
    )
  }
}

export async function onRequest(context) {
  const { request, env } = context
  const url = new URL(request.url)
  const reqPath = url.pathname
  const rid = crypto.randomUUID().slice(0, 8)

  const requestOrigin = request.headers.get('Origin')
  const allowOrigin =
    requestOrigin && requestOrigin !== 'null' ? requestOrigin : new URL(request.url).origin

  // OPTIONS preflight
  if (request.method === 'OPTIONS' && reqPath.startsWith('/api/')) {
    return preflightResponse(allowOrigin)
  }

  // Next.js API backend — /api/* (includes local auth at /api/auth/*)
  if (reqPath.startsWith('/api/')) {
    return proxyApi(request, reqPath, url, env, allowOrigin, rid)
  }

  // Static assets from dist; SPA fallback handled by Pages
  return context.next()
}