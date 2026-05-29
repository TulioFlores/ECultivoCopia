'use client';

import { useState } from 'react';
import ChangePasswordModal from './ChangePasswordModal';
import MfaSection from './MfaSection';

export default function SecuritySection() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-content-main mb-1">Seguridad</h2>
        <p className="text-sm text-content-muted">Gestiona la seguridad de tu cuenta</p>
      </div>

      <div className="bg-surface border border-outline-subtle rounded-lg p-6 space-y-4">
        {/* Change Password */}
        <div className="flex items-start justify-between pb-4 border-b border-outline-subtle">
          <div>
            <h3 className="font-semibold text-content-main">Contraseña</h3>
            <p className="text-sm text-content-muted mt-1">
              Actualiza tu contraseña regularmente para mantener tu cuenta segura. Usa al menos 10 caracteres con mayúsculas, minúsculas, números y símbolos.
            </p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="text-sm link-brand whitespace-nowrap ml-4 hover:underline"
          >
            Cambiar contraseña
          </button>
        </div>
        <MfaSection />
      </div>

      <ChangePasswordModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
