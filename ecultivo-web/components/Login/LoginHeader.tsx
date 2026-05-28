import Image from 'next/image';

export default function LoginHeader() {
  return (
    <div className="mb-6 md:mb-5 lg:mb-7 flex flex-col md:flex-row items-center justify-center gap-4 text-center md:text-left">
      <div className="flex h-20 w-20 md:h-12 md:w-12 lg:h-14 lg:w-14 shrink-0 items-center justify-center">
        <Image
          src="/logo_ecultivo.svg"
          alt="ECultivo Logo"
          width={88}
          height={88}
          priority
          className="h-20 w-20 md:h-11 md:w-11 lg:h-18 lg:w-18"
        />
      </div>

      <div className="min-w-0 space-y-1">
        <h2 className="text-xl font-bold text-content-main">
          Bienvenido de nuevo a ECultivo
        </h2>
        <p className="text-sm leading-snug text-content-muted">
          Ingresa tus credenciales para acceder a tu panel
        </p>
      </div>
    </div>
  );
}
