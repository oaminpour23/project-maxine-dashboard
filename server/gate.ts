// Puts this dashboard behind omidaminpour.com's shared password.
// The site's login sets a signed `oa_session` cookie on .omidaminpour.com; this checks it.
import { SESSION_COOKIE, verifySessionToken } from './session.js';

export interface GateEnv { SESSION_SECRET?: string; CANONICAL_HOST?: string }

const LOGIN_URL = 'https://omidaminpour.com/login';
/** Old public production URLs that went out before the custom domain; they forward to CANONICAL_HOST. */
const LEGACY_HOSTS = ['project-maxine-dashboard.vercel.app'];

function readCookie(header: string | null, name: string): string | undefined {
  for (const part of (header ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return undefined;
}

/** Returns a Response to short-circuit the request, or undefined to let it through. */
export async function gate(request: Request, env: GateEnv): Promise<Response | undefined> {
  const url = new URL(request.url);
  const canonical = env.CANONICAL_HOST;
  if (canonical && LEGACY_HOSTS.includes(url.host)) {
    return Response.redirect(`https://${canonical}${url.pathname}${url.search}`, 308);
  }
  if (!canonical || url.host !== canonical) return undefined;

  const session = await verifySessionToken(readCookie(request.headers.get('cookie'), SESSION_COOKIE), env.SESSION_SECRET ?? '');
  if (session) return undefined;
  if (url.pathname.startsWith('/api/')) {
    return Response.json({ error: 'auth' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  return Response.redirect(`${LOGIN_URL}?next=${encodeURIComponent(url.href)}`, 307);
}
