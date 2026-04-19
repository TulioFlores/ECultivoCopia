import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: process.env.NODE_ENV === 'production'
                    ? 'https://ecultivo.vercel.app/api/:path*' // Cambia esto por tu URL real
                    : 'http://localhost:3000/api/:path*',
            },
        ];
    },
};

export default nextConfig;
