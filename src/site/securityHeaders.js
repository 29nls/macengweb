// Security headers for Worker and Node responses. Mirrors public/_headers
// for static assets served directly by Cloudflare.
const SCRIPT_SRC_BASE =
  "'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com"

const CSP_BASE =
  `default-src 'self'; script-src ${SCRIPT_SRC_BASE}; ` +
  "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; " +
  "connect-src 'self' https://challenges.cloudflare.com https://cloudflareinsights.com; " +
  "frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; " +
  "form-action 'self' mailto:; frame-ancestors 'self'"

// Nonce acak untuk script-src. Cloudflare membaca nonce dari header CSP dan
// menambahkannya ke script sisipan edge (JavaScript Detections/Bot Fight Mode).
export const createNonce = () => {
  const bytes = new Uint8Array(16)
  globalThis.crypto.getRandomValues(bytes)
  return btoa(String.fromCharCode(...bytes))
}

export const contentSecurityPolicy = (nonce) =>
  nonce ? CSP_BASE.replace(`script-src ${SCRIPT_SRC_BASE}`, `script-src 'nonce-${nonce}' ${SCRIPT_SRC_BASE}`) : CSP_BASE

export const securityHeaders = (nonce) => ({
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy': contentSecurityPolicy(nonce),
})

export const SECURITY_HEADERS = securityHeaders()

export const applySecurityHeaders = (headers, nonce) => {
  for (const [name, value] of Object.entries(securityHeaders(nonce))) {
    headers.set(name, value)
  }
}

// Asset bindings can return responses with immutable headers.
export const withSecurityHeaders = (response, nonce) => {
  try {
    applySecurityHeaders(response.headers, nonce)
    return response
  } catch {
    const headers = new Headers(response.headers)
    applySecurityHeaders(headers, nonce)
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  }
}
