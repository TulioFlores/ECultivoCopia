'use client';

import { FcGoogle } from 'react-icons/fc';

type GoogleAuthButtonProps = {
  label: string;
};

export function GoogleAuthButton({ label }: GoogleAuthButtonProps) {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
  const isLocalApi = configuredApiUrl && /^(https?:\/\/)(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredApiUrl);
  const isProductionBuild = process.env.NODE_ENV === 'production';
  const isProductionHost = typeof window !== 'undefined' && !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  const apiUrl = (isProductionBuild || isProductionHost) && (!configuredApiUrl || isLocalApi)
    ? 'https://api.ecultivo.xyz'
    : configuredApiUrl;
  const googleAuthUrl = apiUrl ? `${apiUrl}/api/auth/google` : '/api/auth/google';

  return (
    <a
      href={googleAuthUrl}
      className="w-full py-3 px-4 font-semibold rounded-lg transition-all duration-200 border border-outline-strong text-content-main hover:bg-surface-hover flex items-center justify-center gap-3"
    >
      <FcGoogle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
