import { cookies } from "next/headers";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Used from Server Components to fetch data during SSR. Unlike the browser,
// the Next.js server has no cookies of its own, so the admin's session
// cookie has to be forwarded explicitly from the incoming request.
export async function fetchFromAPIServer(path, { cache = "no-store", next } = {}) {
    const cookieHeader = cookies().toString();
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;

    const res = await fetch(`${API_BASE_URL}${normalizedPath}`, {
        method: "GET",
        headers: {
            Cookie: cookieHeader,
            "Content-Type": "application/json",
        },
        cache,
        ...(next ? { next } : {}),
    });

    if (!res.ok) {
        const error = new Error(`Backend request failed: ${res.status}`);
        error.status = res.status;
        throw error;
    }

    return res.json();
}
