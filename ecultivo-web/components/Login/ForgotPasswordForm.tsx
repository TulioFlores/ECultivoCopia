'use client';

import { useState } from 'react';
import { Input } from '../UI/Input';
import { Button } from '../UI/Button';
import { Alert } from '../UI/Alert';
import { csrfFetch } from '@/lib/csrf';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return; // Prevents infinite clicking

    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await csrfFetch(`/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.mensaje || data.message || 'Error al solicitar el cambio de contraseña');
      }

      // Backend may return 'mensaje' instead of 'message'
      setMessage(data.mensaje || data.message || '¡Enviado! Revisa tu bandeja de entrada para restablecer la contraseña.');
      
      // Opcionalmente, puedes redirigir después de unos segundos
      setTimeout(() => {
        window.location.href = '/login';
      }, 4000);

    } catch (err: any) {
      setError(err.message || 'Hubo un error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-content-main">¿Olvidaste tu contraseña?</h1>
        <p className="text-sm text-content-muted">
          Ingresa tu correo electrónico y te enviaremos un enlace para restablecerla.
        </p>
      </div>

      <Alert message={error} variant="error" />
      {message && <Alert message={message} variant="success" />}

      {!message && (
        <>
          <Input
            label="Correo electrónico"
            id="email"
            type="email"
            placeholder="tu@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" isLoading={isLoading} loadingText="Enviando...">
            Enviar enlace de recuperación
          </Button>
        </>
      )}

      <div className="text-center">
        <a href="/login" className="text-sm link-brand">
          Volver al inicio de sesión
        </a>
      </div>
    </form>
  );
}
