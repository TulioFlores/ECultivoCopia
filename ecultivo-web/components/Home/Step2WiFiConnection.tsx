'use client';

import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface Step2Props {
  formData: {
    wifiName: string;
    wifiPassword: string;
  };
  setFormData: (data: any) => void;
  availableNetworks?: string[];
  onNext: () => void;
  onBack: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  isLoading?: boolean;
  isConfigMode?: boolean;
}

import { RefreshCw } from 'lucide-react';

export default function Step2WiFiConnection({ 
  formData, 
  setFormData, 
  availableNetworks = [], 
  onNext, 
  onBack,
  onRefresh,
  isRefreshing = false,
  isLoading = false,
  isConfigMode = false
}: Step2Props) {
  const [showPassword, setShowPassword] = useState(false);

  const isValid = formData.wifiName.trim() !== '' && formData.wifiPassword.trim() !== '' && !isLoading;

  return (
    <div className="space-y-6">
      {/* Header & Stepper (Hidden in config mode) */}
      {!isConfigMode ? (
        <>
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-4">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 8C15 8 11 10 8 13M20 14C16.5 14 13 15.5 11 17.5M20 20C17.5 20 15.5 21 14 22.5" stroke="#44A944" strokeWidth="2" />
              </svg>
            </div>
            <h2 style={{ color: 'var(--color-content-main)' }} className="text-xl font-bold">
              Conexión Wi-Fi
            </h2>
            <p style={{ color: 'var(--color-content-muted)' }} className="text-sm">
              Conecta la planta con un dispositivo ECultivo para recibir información de cuidado en tiempo real
            </p>
          </div>

          <div className="flex items-center justify-center gap-2">
            <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
            <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-4 h-1 rounded" />
            <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
            <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-4 h-1 rounded" />
            <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
            <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-4 h-1 rounded" />
            <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">4</div>
            <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-4 h-1 rounded" />
            <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 text-sm font-semibold">5</div>
          </div>
        </>
      ) : (
        <div className="text-center">
          <h2 style={{ color: 'var(--color-content-main)' }} className="text-xl font-bold">
            Ajustes de Wi-Fi
          </h2>
        </div>
      )}

      {/* Info Box */}
      <div
        style={{
          backgroundColor: 'var(--color-success-subtle)',
          borderColor: 'var(--color-brand-main)',
        }}
        className="p-4 rounded-lg border"
      >
        <p style={{ color: 'var(--color-brand-main)' }} className="text-sm">
          Conecta la teléfono a la red Wi-Fi si aparece de tu dispositivo ej. ECultivo_XXX1 y luego ingresa los datos de tu red local
        </p>
      </div>

      {/* Form Section */}
      <div className="space-y-4">
        {/* WiFi Name */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label style={{ color: 'var(--color-content-main)' }} className="block text-sm font-semibold">
              Nombre de la Red Wi-Fi *
            </label>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing || isLoading}
                className="flex items-center gap-1.5 text-xs font-bold text-brand-main hover:opacity-80 transition-all disabled:opacity-30"
              >
                <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                {isRefreshing ? 'Buscando...' : 'Refrescar'}
              </button>
            )}
          </div>
          <select
            value={formData.wifiName}
            onChange={(e) => setFormData({ ...formData, wifiName: e.target.value })}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-content-main)',
              borderColor: 'var(--color-outline-subtle)',
            }}
            className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-offset-0"
          >
            <option value="">Selecciona una red...</option>
            {availableNetworks.length > 0 ? (
              availableNetworks.map((ssid, index) => (
                <option key={index} value={ssid}>{ssid}</option>
              ))
            ) : (
              <option value="" disabled>No se encontraron redes</option>
            )}
          </select>
        </div>

        {/* WiFi Password */}
        <div className="space-y-2">
          <label style={{ color: 'var(--color-content-main)' }} className="block text-sm font-semibold">
            Contraseña de Wi-Fi *
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Ingresa tu contraseña"
              value={formData.wifiPassword}
              onChange={(e) => setFormData({ ...formData, wifiPassword: e.target.value })}
              style={{
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-content-main)',
                borderColor: 'var(--color-outline-subtle)',
              }}
              className="w-full px-3 py-2 rounded-lg border placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ color: 'var(--color-content-muted)' }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p style={{ color: 'var(--color-content-muted)' }} className="text-xs">
            Tu contraseña no se enviará por internet, solo se guardará en el dispositivo
          </p>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          style={{
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-content-main)',
            borderColor: 'var(--color-outline-strong)',
          }}
          className="flex-1 py-3 font-semibold rounded-lg border transition-colors hover:opacity-70"
        >
          ← Atrás
        </button>
        <button
          onClick={onNext}
          disabled={!isValid}
          style={{
            backgroundColor: 'var(--color-brand-main)',
            color: 'var(--theme-tooltip-text)',
          }}
          className="flex-1 py-3 font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Conectando...
            </>
          ) : (
            '✓ Vincular y Conectar'
          )}
        </button>
      </div>
    </div>
  );
}
