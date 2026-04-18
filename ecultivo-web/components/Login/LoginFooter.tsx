'use client';

export default function LoginFooter() {
  return (
    <div className="mt-8 pt-6 border-t border-outline-subtle space-y-3 text-center">
      <div className="flex gap-4 justify-center text-sm">
        <a href="/privacy" className="link-brand">
          Política de Privacidad
        </a>
        <span className="text-outline-strong">·</span>
        <a href="/terms" className="link-brand">
          Términos de Servicio
        </a>
      </div>
    </div>
  );
}
