'use client';

import React, { useState } from 'react';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';
import { PasswordField } from '../UI/PasswordField';
import { Loader2, AlertTriangle } from 'lucide-react';

interface DeleteDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (password: string) => Promise<void>;
  deviceName: string;
}

export const DeleteDeviceModal = ({ isOpen, onClose, onConfirm, deviceName }: DeleteDeviceModalProps) => {
  const [password, setPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('La contraseña es obligatoria');
      return;
    }

    setIsDeleting(true);
    setError(null);
    try {
      await onConfirm(password);
    } catch (err: any) {
      setError(err.message || 'Error al eliminar el dispositivo');
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Eliminar ${deviceName}`}
      icon={<AlertTriangle size={24} className="text-error-main" />}
    >
      <p className="text-content-muted text-center mb-6 leading-relaxed text-sm">
        Esta acción desactivará el dispositivo de tu cuenta de forma permanente. Para confirmar, por favor ingresa tu contraseña.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordField
          label="Tu Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Ingresa tu contraseña"
          className="w-full"
        />

        {error && (
          <div className="p-3 rounded-xl bg-error-main/10 text-error-main text-xs font-medium flex items-center">
            <AlertTriangle size={14} className="mr-2 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button 
            type="button"
            variant="outline" 
            onClick={onClose} 
            className="flex-1"
            disabled={isDeleting}
          >
            Cancelar
          </Button>
          <Button 
            type="submit"
            className="flex-1 bg-error-main hover:bg-error-hover text-white border-none"
            disabled={isDeleting}
          >
            {isDeleting ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              'Eliminar'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
