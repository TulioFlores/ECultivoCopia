'use client';

import { useState } from 'react';

export default function PreferencesSection() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-content-main mb-1">Preferencias</h2>
        <p className="text-sm text-content-muted">Personaliza la experiencia en ECultivo</p>
      </div>

      <div className="bg-surface border border-outline-subtle rounded-lg p-6 space-y-4">
        {/* Email Notifications */}
        <div className="flex items-center justify-between pb-4 border-b border-outline-subtle">
          <div>
            <h3 className="font-semibold text-content-main">Notificaciones por correo</h3>
            <p className="text-sm text-content-muted mt-1">Recibe alertas sobre tus plantas por email</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="sr-only peer"
            />
            <div
              className="w-11 h-6 rounded-full peer transition-colors"
              style={{
                backgroundColor: emailNotifications
                  ? 'var(--color-brand-main)'
                  : 'var(--color-outline-subtle)',
              }}
            />
            <span
              className="absolute left-1 top-1 w-4 h-4 rounded-full transition-transform"
              style={{
                backgroundColor: 'white',
                transform: emailNotifications ? 'translateX(20px)' : 'translateX(0)',
              }}
            />
          </label>
        </div>

        {/* Push Notifications */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-content-main">Notificaciones push</h3>
            <p className="text-sm text-content-muted mt-1">Recibe alertas en tiempo real en tu dispositivo</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={pushNotifications}
              onChange={(e) => setPushNotifications(e.target.checked)}
              className="sr-only peer"
            />
            <div
              className="w-11 h-6 rounded-full peer transition-colors"
              style={{
                backgroundColor: pushNotifications
                  ? 'var(--color-brand-main)'
                  : 'var(--color-outline-subtle)',
              }}
            />
            <span
              className="absolute left-1 top-1 w-4 h-4 rounded-full transition-transform"
              style={{
                backgroundColor: 'white',
                transform: pushNotifications ? 'translateX(20px)' : 'translateX(0)',
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
