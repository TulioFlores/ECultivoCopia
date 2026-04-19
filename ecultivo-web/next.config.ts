import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                // Usando tu variable existente NEXT_PUBLIC_API_URL
                destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://146.190.151.206:3000'}/api/:path*`,
            },
        ];
    },
};

export default nextConfig;
