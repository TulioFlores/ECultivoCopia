'use client';

import { useState } from 'react';

export default function PreferencesSection() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [bombaActivada, setBombaActivada] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // MAC del ESP32 temporal. En el futuro puede venir como prop o de un endpoint.
  const macAddressESP32 = "AA:BB:CC:DD:EE:FF"; 

  const toggleBomba = async () => {
    setIsLoading(true);
    const nuevoEstado = !bombaActivada ? 'ON' : 'OFF';
    
    try {
      const response = await fetch('http://localhost:3000/api/dispositivos/bomba', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          estado: nuevoEstado,
          mac_address: macAddressESP32 
        })
      });

      if (response.ok) {
        setBombaActivada(!bombaActivada);
      } else {
        console.error("Error al accionar la bomba");
      }
    } catch (error) {
      console.error("Error de red:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-content-main mb-1">Control Remoto y Preferencias</h2>
        <p className="text-sm text-content-muted">Administra el riego remoto y personaliza tu experiencia en ECultivo</p>
      </div>

      <div className="bg-surface border border-outline-subtle rounded-lg p-6 space-y-4">
        {/* Control de Bomba de Agua */}
        <div className="flex items-center justify-between pb-4 border-b border-outline-subtle">
          <div>
            <h3 className="font-semibold text-content-main">Bomba de Agua Manual</h3>
            <p className="text-sm text-content-muted mt-1">Activa o desactiva el riego de tus plantas remotamente</p>
          </div>
          <button
            onClick={toggleBomba}
            disabled={isLoading}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              bombaActivada 
                ? 'bg-red-500 text-white hover:bg-red-600' 
                : 'bg-brand-main text-white hover:bg-brand-dark'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Enviando...' : bombaActivada ? 'Apagar Bomba' : 'Encender Bomba'}
          </button>
        </div>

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
