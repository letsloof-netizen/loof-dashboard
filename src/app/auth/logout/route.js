import { NextResponse } from "next/server";

// The session cookie is httpOnly, so it can only be cleared by a
// same-origin Set-Cookie response - client JS (document.cookie) can't
// touch it. This route runs server-side and clears both the session
// and roles cookies before sending the browser back to /login.
export async function GET(request) {
    const response = NextResponse.redirect(new URL("/login", request.url));

    response.cookies.delete("session_id");
    response.cookies.delete("loof_admin_roles");

    return response;
}
