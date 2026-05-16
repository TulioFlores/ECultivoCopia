import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    async rewrites() {
        return [
            // Sistema experto en ml_service (puerto 8000)
            {
                source: '/api/expert/:path*',
                destination: `${process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000'}/expert/:path*`,
            },
            // Backend principal (Node/Express)
            {
                source: '/api/:path*',
                destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000'}/api/:path*`,
            },
        ];
    },
};

export default nextConfig;
