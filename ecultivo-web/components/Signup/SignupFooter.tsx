import Link from 'next/link';

export default function SignupFooter() {
  return (
    <div className="mt-6 pt-4 border-t border-outline-subtle space-y-3 text-center">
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
