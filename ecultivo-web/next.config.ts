import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
