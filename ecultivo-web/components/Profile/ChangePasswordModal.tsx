'use client';

import { useState } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import { PasswordField } from '../UI/PasswordField';
import { Button } from '../UI/Button';
import { Alert } from '../UI/Alert';
import { csrfFetch } from '@/lib/csrf';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const [formData, setFormData] = useState({
    passwordActual: '',
    passwordNueva: '',
    confirmarPassword: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const requirements = [
    { label: 'Mínimo 10 caracteres', met: formData.passwordNueva.length >= 10 },
    { label: 'Al menos una mayúscula', met: /[A-Z]/.test(formData.passwordNueva) },
    { label: 'Al menos una minúscula', met: /[a-z]/.test(formData.passwordNueva) },
    { label: 'Al menos un número', met: /[0-9]/.test(formData.passwordNueva) },
    { label: 'Al menos un carácter especial', met: /[^A-Za-z0-9]/.test(formData.passwordNueva) },
  ];

  const allMet = requirements.every((req) => req.met);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.passwordNueva !== formData.confirmarPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!allMet) {
      setError('La nueva contraseña no cumple con los requisitos');
      return;
    }

    setIsLoading(true);

    try {
      const response = await csrfFetch('/api/usuarios/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          password_actual: formData.passwordActual,
          password_nuevo: formData.passwordNueva,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.mensaje || 'Error al cambiar la contraseña');
      }

      setSuccess(true);
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      passwordActual: '',
      passwordNueva: '',
      confirmarPassword: '',
    });
    setError(null);
    setSuccess(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        style={{ backgroundColor: 'var(--color-surface)' }}
        className="relative w-full max-w-md rounded-2xl shadow-2xl p-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-1 rounded-lg transition-colors hover:bg-zinc-100"
          style={{ color: 'var(--color-content-muted)' }}
        >
          <X size={24} />
        </button>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-zinc-900">Cambiar Contraseña</h2>
          <p className="text-sm text-zinc-500 mt-1">
            Ingresa tu contraseña actual y la nueva para continuar.
          </p>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4 animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600">
              <Check size={32} />
            </div>
            <p className="text-lg font-semibold text-zinc-900">¡Contraseña actualizada!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <Alert variant="error" className="py-2 px-3 text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                {error}
              </Alert>
            )}

            <PasswordField
              label="Contraseña Actual"
              id="passwordActual"
              value={formData.passwordActual}
              onChange={(e) => setFormData({ ...formData, passwordActual: e.target.value })}
              required
              disabled={isLoading}
            />

            <div className="space-y-4">
              <PasswordField
                label="Nueva Contraseña"
                id="passwordNueva"
                value={formData.passwordNueva}
                onChange={(e) => setFormData({ ...formData, passwordNueva: e.target.value })}
                required
                disabled={isLoading}
              />

              <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Requisitos de seguridad</p>
                <ul className="space-y-2">
                  {requirements.map((req, i) => (
                    <li key={i} className="flex items-center text-sm transition-colors duration-200">
                      <div className={`mr-2 rounded-full p-0.5 ${req.met ? 'bg-green-100 text-green-600' : 'bg-zinc-200 text-zinc-400'}`}>
                        <Check size={12} strokeWidth={3} />
                      </div>
                      <span className={req.met ? 'text-zinc-700 font-medium' : 'text-zinc-400'}>
                        {req.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <PasswordField
              label="Confirmar Nueva Contraseña"
              id="confirmarPassword"
              value={formData.confirmarPassword}
              onChange={(e) => setFormData({ ...formData, confirmarPassword: e.target.value })}
              required
              disabled={isLoading}
            />

            <div className="pt-2 flex flex-col gap-3">
              <Button
                type="submit"
                variant="primary"
                className="w-full py-3 h-auto text-base font-bold shadow-lg shadow-green-200"
                isLoading={isLoading}
                disabled={!allMet || !formData.passwordActual || !formData.confirmarPassword}
              >
                Actualizar Contraseña
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleClose}
                disabled={isLoading}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
