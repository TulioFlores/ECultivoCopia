import type { NextConfig } from "next";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
    outputFileTracingRoot: appRoot,
    turbopack: {
        root: appRoot,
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
