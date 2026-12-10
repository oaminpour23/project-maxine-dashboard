// Vercel Routing Middleware: runs before every request except built assets.
import { gate } from './server/gate.js';

export const config = { matcher: ['/((?!assets/).*)'] };

export default function middleware(request: Request) {
  return gate(request, { SESSION_SECRET: process.env.SESSION_SECRET, CANONICAL_HOST: process.env.CANONICAL_HOST });
}
