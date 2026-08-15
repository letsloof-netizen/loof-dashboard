import { cookies } from "next/headers";

const ROLES_COOKIE_KEY = "loof_admin_roles";

export function getRolesFromCookie() {
    const encoded = cookies().get(ROLES_COOKIE_KEY)?.value;
    if (!encoded) {
        return [];
    }

    try {
        const parsed = JSON.parse(atob(encoded));
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Failed to decode roles cookie:", error);
        return [];
    }
}

export function hasRole(roles, role) {
    return roles.includes(role);
}
