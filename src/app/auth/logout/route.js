import { NextResponse } from "next/server";

// The session cookie is httpOnly, so it can only be cleared by a
// same-origin Set-Cookie response - client JS (document.cookie) can't
// touch it. This route runs server-side and clears both the session
// and roles cookies before sending the browser back to /login.
//
// POST, not GET: logging out mutates state, and next/link prefetches GET
// URLs it finds in the viewport or under the cursor (with credentials),
// which silently fired this route and logged the admin out on page load.
// A POST is never prefetched.
export async function POST(request) {
    // 303 so the browser follows the redirect with GET; the default 307
    // preserves the method and would re-POST to /login.
    const response = NextResponse.redirect(new URL("/login", request.url), 303);

    response.cookies.delete("session_id");
    response.cookies.delete("loof_admin_roles");

    return response;
}
