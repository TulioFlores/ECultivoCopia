import Image from 'next/image';

export default function LoginHeader() {
  return (
    <div className="text-center space-y-3 mb-8">
      {/* Logo */}
      <div className="flex justify-center mb-6">
        <Image
          src="/logo_ecultivo.svg"
          alt="ECultivo Logo"
          width={150}
          height={50}
          priority
        />
      </div>

      {/* Subtitle */}
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-content-main">
          Bienvenido de nuevo a ECultivo
        </h2>
        <p className="text-sm text-content-muted">
          Ingresa tus credenciales para acceder a tu panel
        </p>
      </div>
    </div>
  );
}
