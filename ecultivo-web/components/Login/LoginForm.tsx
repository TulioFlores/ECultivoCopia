'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '../UI/Input';
import { PasswordField } from '../UI/PasswordField';
import { Button } from '../UI/Button';
import { Alert } from '../UI/Alert';
import Link from 'next/link';


export default function LoginForm({ 
  onEmailFocus, 
  onEmailBlur,
  onPasswordFocus,
  onPasswordBlur,
  onShowPasswordChange,
  onType
}: { 
  onEmailFocus?: () => void; 
  onEmailBlur?: () => void; 
  onPasswordFocus?: () => void;
  onPasswordBlur?: () => void;
  onShowPasswordChange?: (show: boolean) => void;
  onType?: () => void;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Si es un error del servidor (500), mostramos un mensaje genérico
        if (response.status === 500) {
          throw new Error('Lo sentimos, hubo un problema en el servidor. Inténtalo más tarde.');
        }
        // Para errores 400, 401, etc., usamos el mensaje que viene del backend
        throw new Error(data.mensaje || 'Error al iniciar sesión');
      }

      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/home');
    } catch (err: any) {
      setError(err.message || 'Hubo un error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (onType) onType();
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (onType) onType();
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      <Alert message={error} variant="error" />

      <Input
        label="Correo electrónico"
        id="email"
        type="email"
        placeholder="tu@ejemplo.com"
        value={email}
        onChange={handleEmailChange}
        onFocus={onEmailFocus}
        onBlur={onEmailBlur}
        required
      />

      <PasswordField
        label="Contraseña"
        id="password"
        placeholder="Ingresa tu contraseña"
        value={password}
        onChange={handlePasswordChange}
        onFocus={onPasswordFocus}
        onBlur={onPasswordBlur}
        onShowPasswordChange={onShowPasswordChange}
        required
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <input
            id="remember"
            type="checkbox"
            className="w-4 h-4 rounded cursor-pointer border-outline-strong"
            style={{ accentColor: 'var(--theme-primary)' }}
          />
          <label htmlFor="remember" className="text-sm text-content-main cursor-pointer">
            Recuérdame
          </label>
        </div>
        <Link href="/forgot-password" className="text-sm link-brand">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <Button type="submit" isLoading={isLoading} loadingText="Iniciando sesión...">
        Iniciar sesión
      </Button>

      <div className="text-center">
        <p className="text-sm text-content-main">
          ¿No tienes una cuenta?{' '}
          <Link href="/signup" className="link-brand">
            Crear una cuenta
          </Link>
        </p>
      </div>
    </form>
  );
}
