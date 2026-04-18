'use client';

interface UserData {
  nombre: string;
}

export default function ProfileHeader({ user }: { user: UserData | null }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-content-main mb-2">
        {user ? `Hola, ${user.nombre}` : 'Configuración de Cuenta'}
      </h1>
      <p className="text-content-muted">Administra tu información personal y preferencias</p>
    </div>
  );
}
