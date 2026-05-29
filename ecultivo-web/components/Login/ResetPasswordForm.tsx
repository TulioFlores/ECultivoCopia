'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PasswordField } from '../UI/PasswordField';
import { Button } from '../UI/Button';
import { Alert } from '../UI/Alert';
import { csrfFetch } from '@/lib/csrf';

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Enlace de restablecimiento inválido o faltante.');
    }
  }, [token]);

  const passwordRequirements = [
    { label: 'Mínimo 10 caracteres', met: newPassword.length >= 10 },
    { label: 'Al menos una mayúscula', met: /[A-Z]/.test(newPassword) },
    { label: 'Al menos una minúscula', met: /[a-z]/.test(newPassword) },
    { label: 'Al menos un número', met: /[0-9]/.test(newPassword) },
    { label: 'Al menos un carácter especial', met: /[^A-Za-z0-9]/.test(newPassword) },
    { label: 'No repetir más de 3 veces seguidas', met: newPassword.length > 0 && !/(.)\1{3,}/.test(newPassword) },
  ];

  const allRequirementsMet = passwordRequirements.every(req => req.met);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!allRequirementsMet) {
      setError('La contraseña no cumple con todos los requisitos de seguridad');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await csrfFetch(`/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al restablecer la contraseña');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Hubo un error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="space-y-6 text-center">
        <div className="w-16 h-16 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-content-main">¡Contraseña actualizada!</h2>
        <p className="text-content-muted">Tu contraseña ha sido cambiada exitosamente. Serás redirigido al inicio de sesión en unos segundos.</p>
        <Button onClick={() => router.push('/login')}>Ir al inicio de sesión ahora</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-content-main">Restablecer contraseña</h1>
        <p className="text-sm text-content-muted">
          Ingresa tu nueva contraseña para recuperar el acceso a tu cuenta.
        </p>
      </div>

      <Alert message={error} variant="error" />

      <PasswordField
        label="Nueva contraseña"
        id="newPassword"
        placeholder="Ingresa tu nueva contraseña"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        required
      />

      {/* Requisitos de Contraseña */}
      <div className="space-y-1 pb-2">
        {passwordRequirements.map((req, i) => (
          <div key={i} className="flex items-center gap-2 transition-all duration-200">
            <div className={`w-1.5 h-1.5 rounded-full ${req.met ? 'bg-green-500' : 'bg-outline-strong'}`} />
            <span className={`text-xs ${req.met ? 'text-green-500 font-medium' : 'text-content-muted'}`}>
              {req.label}
            </span>
          </div>
        ))}
      </div>

      <PasswordField
        label="Confirmar contraseña"
        id="confirmPassword"
        placeholder="Repite tu nueva contraseña"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
      />

      <Button type="submit" isLoading={isLoading || !token} disabled={!allRequirementsMet || !token} loadingText="Actualizando...">
        Restablecer contraseña
      </Button>

      <div className="text-center">
        <a href="/login" className="text-sm link-brand">
          Volver al inicio de sesión
        </a>
      </div>
    </form>
  );
}
