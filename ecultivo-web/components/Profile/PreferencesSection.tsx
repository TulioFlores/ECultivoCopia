'use client';

import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { csrfFetch } from '@/lib/csrf';

export default function PreferencesSection() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [ledOn, setLedOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // MAC del ESP32 temporal. En el futuro puede venir como prop o de un endpoint.
  const macAddressESP32 = "A0:B7:65:DD:F4:48";

  const toggleLed = async () => {
    setIsLoading(true);
    const nuevoEstado = !ledOn ? 'ON' : 'OFF';

    try {
      const response = await csrfFetch('/api/dispositivos/led', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          estado: nuevoEstado,
          mac_address: macAddressESP32
        })
      });

      if (response.ok) {
        setLedOn(!ledOn);
      } else {
        console.error("Error al accionar el LED");
        alert('No se pudo controlar el LED');
      }
    } catch (error) {
      console.error("Error de red:", error);
      alert('Error de conexión al servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-content-main mb-1">Control Remoto y Preferencias</h2>
        <p className="text-sm text-content-muted">Administra tus dispositivos y personaliza tu experiencia en ECultivo</p>
      </div>

      <div className="bg-surface border border-outline-subtle rounded-lg p-6 space-y-4">
        {/* Control de LED */}
        <div className="flex items-center justify-between pb-4 border-b border-outline-subtle">
          <div>
            <h3 className="font-semibold text-content-main">Control de Iluminación (LED)</h3>
            <p className="text-sm text-content-muted mt-1">Enciende o apaga el LED de estado de tu dispositivo</p>
          </div>
          <button
            onClick={toggleLed}
            disabled={isLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all disabled:opacity-50 ${ledOn
                ? 'bg-yellow-400 text-yellow-900 shadow-lg shadow-yellow-100'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
          >
            <Lightbulb size={20} className={ledOn ? 'fill-yellow-600' : ''} />
            {isLoading ? 'Enviando...' : ledOn ? 'LED Encendido' : 'LED Apagado'}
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
