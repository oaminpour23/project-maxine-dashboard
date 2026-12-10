import { describe, it, expect } from 'vitest';
import { gate } from '../server/gate.js';
import { createSessionToken } from '../server/session.js';

const SECRET = 'c'.repeat(64);
const env = { SESSION_SECRET: SECRET, CANONICAL_HOST: 'maxine.omidaminpour.com' };
const req = (url: string, cookie?: string) => new Request(url, { headers: cookie ? { cookie } : {} });

describe('gate', () => {
  it('redirects the old vercel.app host to the canonical host, keeping path and query', async () => {
    const res = (await gate(req('https://project-maxine-dashboard.vercel.app/roadmap?x=1'), env))!;
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe('https://maxine.omidaminpour.com/roadmap?x=1');
  });

  it('sends a logged-out visitor on the canonical host to the site login', async () => {
    const res = (await gate(req('https://maxine.omidaminpour.com/'), env))!;
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'https://omidaminpour.com/login?next=https%3A%2F%2Fmaxine.omidaminpour.com%2F',
    );
  });

  it('answers the data API with 401 JSON when logged out', async () => {
    const res = (await gate(req('https://maxine.omidaminpour.com/api/sheets'), env))!;
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'auth' });
  });

  it('lets a valid session through', async () => {
    const t = await createSessionToken(SECRET, { name: 'Jane', company: 'Acme' });
    expect(await gate(req('https://maxine.omidaminpour.com/risks', `foo=1; oa_session=${t}`), env)).toBeUndefined();
  });

  it('rejects a session signed with another secret', async () => {
    const t = await createSessionToken('d'.repeat(64), { name: 'Jane', company: 'Acme' });
    const res = (await gate(req('https://maxine.omidaminpour.com/', `oa_session=${t}`), env))!;
    expect(res.status).toBe(307);
  });

  it('denies everyone on the canonical host when the secret is missing', async () => {
    const t = await createSessionToken(SECRET, { name: 'Jane', company: 'Acme' });
    const res = (await gate(req('https://maxine.omidaminpour.com/', `oa_session=${t}`), { ...env, SESSION_SECRET: '' }))!;
    expect(res.status).toBe(307);
  });

  it('leaves branch previews and localhost alone (Vercel Deployment Protection covers previews)', async () => {
    expect(await gate(req('https://project-maxine-dashboard-git-x-oaminpour.vercel.app/'), env)).toBeUndefined();
    expect(await gate(req('http://localhost:5173/'), env)).toBeUndefined();
  });
});
