import { verifySession } from './lib/auth'

export async function middleware(request) {
    return await verifySession(request);
}

export const config = {
    // "v1" is excluded because it's the backend proxy path (see the
    // rewrites in next.config.mjs) - it must reach the backend even
    // when there's no session yet (e.g. the login request itself).
    // The backend enforces its own auth on protected /v1 routes.
    matcher: ['/((?!api|v1|_next/static|_next/image|.*\\.png$).*)'],
}