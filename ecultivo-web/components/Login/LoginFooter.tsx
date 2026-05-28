'use client';

import Link from 'next/link';

export default function LoginFooter() {
  return (
    <div className="mt-5 lg:mt-8 pt-4 lg:pt-6 border-t border-outline-subtle space-y-3 text-center">
      <div className="flex gap-4 justify-center text-sm">
        <Link href="/privacy" className="link-brand">
          Política de Privacidad
        </Link>
        <span className="text-outline-strong">·</span>
        <Link href="/terms" className="link-brand">
          Términos de Servicio
        </Link>
      </div>
    </div>
  );
}
