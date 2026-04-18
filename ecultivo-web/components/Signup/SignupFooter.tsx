'use client';

export default function SignupFooter() {
  return (
    <div
      style={{
        borderTopColor: 'var(--color-outline-subtle)',
      }}
      className="mt-6 pt-4 border-t space-y-3 text-center"
    >
      <div className="flex gap-4 justify-center text-sm">
        <a
          href="/privacy"
          style={{
            color: 'var(--color-brand-main)',
          }}
          className="transition-colors hover:opacity-80"
        >
          Política de Privacidad
        </a>
        <span style={{ color: 'var(--color-outline-strong)' }}>·</span>
        <a
          href="/terms"
          style={{
            color: 'var(--color-brand-main)',
          }}
          className="transition-colors hover:opacity-80"
        >
          Términos de Servicio
        </a>
      </div>
    </div>
  );
}
