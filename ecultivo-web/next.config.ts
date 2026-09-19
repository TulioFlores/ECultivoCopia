import type { NextConfig } from "next";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = dirname(fileURLToPath(import.meta.url));

const uniqueOrigins = (values: Array<string | undefined>) => {
    const origins = new Set<string>();

    for (const value of values) {
        if (!value) continue;

        try {
            const parsed = new URL(value.trim());
            origins.add(parsed.origin);

            if (parsed.protocol === 'https:') {
                origins.add(`wss://${parsed.host}`);
            }

            if (parsed.protocol === 'http:') {
                origins.add(`ws://${parsed.host}`);
            }
        } catch {
            // Ignorar valores no parseables para no romper el build.
        }
    }

    return Array.from(origins);
};

const apiOrigins = uniqueOrigins([
    process.env.NEXT_PUBLIC_API_URL,
    'http://127.0.0.1:3000',
    'http://localhost:3000',
    'https://api.ecultivo.xyz',
]);

const mlOrigins = uniqueOrigins([
    process.env.ML_SERVICE_URL,
    'http://127.0.0.1:8000',
    'http://localhost:8000',
]);

const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    "'unsafe-eval'",
    'https://cdnjs.cloudflare.com',
];

const contentSecurityPolicyDirectives = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://res.cloudinary.com",
    "font-src 'self' data:",
    `connect-src 'self' ${apiOrigins.join(' ')} ${mlOrigins.join(' ')}`,
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
];

if (process.env.NODE_ENV === 'production') {
    contentSecurityPolicyDirectives.push('upgrade-insecure-requests');
}

const contentSecurityPolicy = contentSecurityPolicyDirectives.join('; ');

const securityHeaders = [
    {
        key: 'Content-Security-Policy',
        value: contentSecurityPolicy,
    },
    {
        key: 'X-Frame-Options',
        value: 'DENY',
    },
    {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
    },
    {
        key: 'X-XSS-Protection',
        value: '1; mode=block',
    },
    {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
    },
    {
        key: 'Permissions-Policy',
        value: 'camera=(), geolocation=(self), microphone=(), payment=(), usb=(), bluetooth=(self)',
    },
    {
        key: 'Strict-Transport-Security',
        value: 'max-age=31536000; includeSubDomains; preload',
    },
];

const nextConfig: NextConfig = {
    outputFileTracingRoot: appRoot,
    turbopack: {
        root: appRoot,
    },
    async headers() {
        return [
            {
                source: '/:path*',
                headers: securityHeaders,
            },
        ];
    },
    async rewrites() {
        const mlServiceUrl = (process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000').trim();
        const apiServiceUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000').trim();

        return [
            // Sistema experto en ml_service (puerto 8000)
            {
                source: '/api/expert/:path*',
                destination: `${mlServiceUrl}/expert/:path*`,
            },
            // Backend principal (Node/Express)
            {
                source: '/api/:path*',
                destination: `${apiServiceUrl}/api/:path*`,
            },
        ];
    },
};

export default nextConfig;
