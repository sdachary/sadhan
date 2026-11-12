/**
 * Sadhan — Cloudflare Pages Functions
 * Same-origin proxy: /api/* → Next.js API backend (oradb :4002 via nginx),
 * /auth/v2/* → shared Better-Auth (mapped to /api/auth/* on oradb:4000).
 *
 * Cookies are first-party on sadhan.vayalabs.in this way; Set-Cookie is
 * forwarded so sessions stick. Non-API paths fall through to the SPA.
 */

const ORADB_FALLBACK = 'https://api.vayalabs.in'
const API_FALLBACK = 'https://api-sadhan.vayalabs.in'
const APP_NAME = 'sadhan'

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

async function proxyBetterAuth(request, reqPath, url, env, allowOrigin, rid) {
  try {
    const ORADB = env.ORADB_URL || ORADB_FALLBACK
    const baPath = reqPath.replace(/^\/auth\/v2/, '/api/auth')
    const proxyUrl = `${ORADB}${baPath}${url.search}`

    const modifiedHeaders = new Headers(request.headers)
    modifiedHeaders.delete('host')
    // Set x-app-name so Better-Auth knows which app this request is for
    modifiedHeaders.set('x-app-name', APP_NAME)
    // Forward Origin for Better-Auth app derivation (via hostname map)
    const origin = request.headers.get('Origin')
    if (origin) modifiedHeaders.set('Origin', origin)

    const response = await fetch(proxyUrl, {
      method: request.method,
      headers: modifiedHeaders,
      body: request.method === 'GET' || request.method === 'HEAD' ? null : await request.arrayBuffer(),
      redirect: 'manual',
    })

    const setCookies = cookiesFrom(response)

    // App isolation: only accounts registered for sadhan pass
    const appCheckPaths = ['/api/auth/sign-in/email', '/api/auth/session', '/api/auth/sign-up/email', '/api/auth/verify']
    if (
      appCheckPaths.some((p) => baPath === p || baPath.startsWith(p)) &&
      response.ok &&
      response.headers.get('content-type')?.includes('json')
    ) {
      const body = await response.json()
      const user = body?.user || body?.data?.user || null
      if (user && !user.app) user.app = APP_NAME
      if (user && user.app !== APP_NAME) {
        return new Response(
          JSON.stringify({ error: `Access denied: this account is not registered with ${APP_NAME}.` }),
          {
            status: 403,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': allowOrigin, ...securityHeaders },
          },
        )
      }
      const headers = new Headers({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': allowOrigin,
        'Vary': 'Origin',
        'X-Request-Id': rid,
        ...securityHeaders,
      })
      setCookies.forEach((c) => headers.append('Set-Cookie', c))
      return new Response(JSON.stringify(body), { status: response.status, headers })
    }

    const headers = new Headers(response.headers)
    headers.delete('set-cookie')
    headers.set('Access-Control-Allow-Origin', allowOrigin)
    headers.set('Vary', 'Origin')
    headers.set('X-Request-Id', rid)
    setCookies.forEach((c) => headers.append('Set-Cookie', c))

    if (baPath === '/api/auth/sign-out') {
      ;['better-auth.session_token', `${APP_NAME}-better-auth`].forEach((name) =>
        headers.append('Set-Cookie', `${name}=; Path=/; Max-Age=0; SameSite=Lax`),
      )
    }

    return new Response(response.body, { status: response.status, headers })
  } catch {
    return new Response(
      JSON.stringify({ error: 'Auth server unreachable', meta: { request_id: rid, timestamp: new Date().toISOString() } }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': allowOrigin, ...securityHeaders },
      },
    )
  }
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
  if (request.method === 'OPTIONS' && (reqPath.startsWith('/api/') || reqPath.startsWith('/auth/v2/'))) {
    return preflightResponse(allowOrigin)
  }

  // ponytail: /auth/v2/session is a SPA page, not a Better-Auth endpoint — render via the SPA
  if (reqPath === '/auth/v2/session' || reqPath.startsWith('/auth/v2/session/')) {
    return context.next()
  }

  // Better-Auth proxy — /auth/v2/* (browser path) → /api/auth/* (oradb:4000)
  if (reqPath.startsWith('/auth/v2/')) {
    return proxyBetterAuth(request, reqPath, url, env, allowOrigin, rid)
  }

  // Next.js API backend — /api/*
  if (reqPath.startsWith('/api/')) {
    return proxyApi(request, reqPath, url, env, allowOrigin, rid)
  }

  // Static assets from dist; SPA fallback handled by Pages
  return context.next()
}