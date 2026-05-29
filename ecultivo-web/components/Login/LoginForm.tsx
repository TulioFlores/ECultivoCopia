'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '../UI/Input';
import { PasswordField } from '../UI/PasswordField';
import { Button } from '../UI/Button';
import { Alert } from '../UI/Alert';
import { GoogleAuthButton } from '../UI/GoogleAuthButton';
import Link from 'next/link';
import { csrfFetch } from '@/lib/csrf';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function LoginForm({
  onEmailFocus,
  onEmailBlur,
  onPasswordFocus,
  onPasswordBlur,
  onShowPasswordChange,
  onType,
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
  const [mfaCode, setMfaCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const googleError = searchParams.get('error');
    if (!googleError) return;

    const messages: Record<string, string> = {
      google_config: 'Falta configurar Google en el servidor.',
      google_state: 'No pudimos validar la sesión de Google. Inténtalo de nuevo.',
      google_token: 'Google no pudo completar el acceso. Inténtalo otra vez.',
      google_profile: 'No pudimos obtener tu perfil de Google.',
      google_email: 'Tu cuenta de Google no tiene un correo verificado.',
      google_auth: 'Hubo un problema al iniciar sesión con Google.',
    };

    setError(messages[googleError] || 'Hubo un problema al iniciar sesión con Google.');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await csrfFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, mfaCode: mfaRequired ? mfaCode : undefined }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 500) {
          throw new Error('Lo sentimos, hubo un problema en el servidor. Inténtalo más tarde.');
        }

        throw new Error(data.mensaje || 'Error al iniciar sesión');
      }

      if (data.mfaRequired) {
        setMfaRequired(true);
        setMfaCode('');
        return;
      }

      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/home');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Hubo un error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setMfaRequired(false);
    setMfaCode('');
    if (onType) onType();
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setMfaRequired(false);
    setMfaCode('');
    if (onType) onType();
  };

  const handleMfaBack = () => {
    setMfaRequired(false);
    setMfaCode('');
    setError('');
  };

  if (mfaRequired) {
    return (
      <form onSubmit={handleSubmit} className="w-full space-y-5">
        <Alert message={error} variant="error" />

        <div className="rounded-lg border border-outline-subtle bg-surface p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-dark">
              <ShieldCheck size={22} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-content-main">Verifica tu identidad</h2>
              <p className="mt-1 text-sm leading-5 text-content-muted">
                Ingresa el codigo de 6 digitos que aparece en tu app autenticadora.
              </p>
              <p className="mt-3 truncate text-xs font-medium text-content-muted">
                Cuenta: <span className="text-content-main">{email}</span>
              </p>
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="mfaCode" className="label-form mb-2 block">
              Codigo de autenticacion
            </label>
            <input
              id="mfaCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              placeholder="000000"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="input-field w-full text-center text-2xl font-semibold tracking-[0.45em]"
              required
            />
            <p className="mt-2 text-xs text-content-muted">
              El codigo cambia cada pocos segundos. Usa el mas reciente.
            </p>
          </div>
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          loadingText="Verificando..."
          disabled={mfaCode.length !== 6}
        >
          Verificar codigo
        </Button>

        <button
          type="button"
          onClick={handleMfaBack}
          disabled={isLoading}
          className="mx-auto flex items-center gap-2 text-sm font-medium text-content-muted transition-colors hover:text-content-main disabled:opacity-50"
        >
          <ArrowLeft size={16} />
          Cambiar correo o contrasena
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4 lg:space-y-6">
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

      <div className="flex items-center justify-end">
        <Link href="/forgot-password" className="text-sm link-brand">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <Button type="submit" isLoading={isLoading} loadingText="Iniciando sesión...">
        Iniciar sesión
      </Button>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-outline-strong" />
        <span className="text-xs text-content-muted">o</span>
        <div className="h-px flex-1 bg-outline-strong" />
      </div>

      <GoogleAuthButton label="Continuar con Google" />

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
