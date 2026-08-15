/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'http',
                hostname: '127.0.0.1',
                port: '8000',
            }
        ]
    },
    // Proxy API calls through the Next.js server so the backend's session
    // cookie (set via Set-Cookie on the fiber session middleware) is stored
    // as a same-origin, first-party cookie for this app. Without this, the
    // browser talks directly to NEXT_PUBLIC_API_URL (a different origin),
    // the session cookie ends up scoped to that origin, and middleware.js
    // never sees it on incoming requests.
    async rewrites() {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
        return [
            {
                source: '/v1/:path*',
                destination: `${apiUrl}/v1/:path*`,
            },
        ];
    },
};

export default nextConfig;
