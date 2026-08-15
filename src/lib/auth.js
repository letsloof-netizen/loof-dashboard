import { postDataToAPI } from "./api";

const ROLES_COOKIE_KEY = "loof_admin_roles";

function isLoginSuccess(payload) {
    return payload?.status === "success" || payload?.success === true;
}

function extractRoles(payload) {
    return (
        payload?.data?.roles ||
        payload?.user?.roles ||
        payload?.data?.roles ||
        payload?.roles ||
        []
    );
}

export async function login(formData) {
    const res = await postDataToAPI("/v1/admins/login", formData);

    const success = isLoginSuccess(res);
    if (success && typeof document !== "undefined") {
        const roles = extractRoles(res);
        const encodedRoles = btoa(JSON.stringify(roles));
        document.cookie = `${ROLES_COOKIE_KEY}=${encodedRoles}; Path=/; Max-Age=86400; SameSite=Lax`;
    }

    return success;
}

export async function logout() {
    if (typeof document !== "undefined") {
        document.cookie = `${ROLES_COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
}

const SESSION_COOKIE_KEY = "session_id";

export async function verifySession(request) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_KEY)?.value;
    const { pathname } = request.nextUrl;
    const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/otp");

    if (sessionCookie && isAuthRoute) {
        return Response.redirect(new URL("/", request.url));
    }

    if (!sessionCookie && !isAuthRoute) {
        return Response.redirect(new URL("/login", request.url));
    }
}

export async function getRoutes() {
    return [];
}
