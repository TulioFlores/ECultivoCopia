'use client';

import { useEffect, useState } from 'react';
import ProfileHeader from './ProfileHeader';
import UserInfo from './UserInfo';
import SecuritySection from './SecuritySection';
import DeviceIntervalControl from './DeviceIntervalControl';

interface UserData {
  id: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  email: string;
}

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Error al recuperar el perfil';

export default function ProfileContainer() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/usuarios/perfil', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Error al recuperar el perfil');
      }

      const result = await response.json();
      if (result.success || result.id) {
        setUser(result.datos || result);
      } else {
        throw new Error(result.mensaje || result.message || 'Error al recuperar el perfil');
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdate = (updatedUser: UserData) => {
    setUser(updatedUser);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <p className="text-content-muted">Cargando perfil...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ProfileHeader user={user} />

        <div className="space-y-8">
          <UserInfo user={user} onUpdate={handleUpdate} />
          <DeviceIntervalControl />
          <SecuritySection />
          {/* <PreferencesSection /> */}
        </div>
      </main>
    </div>
  );
}
