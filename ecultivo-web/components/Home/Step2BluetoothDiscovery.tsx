'use client';

import { Bluetooth } from 'lucide-react';

interface Step2Props {
  onNext: () => void;
  onBack: () => void;
}

export default function Step2BluetoothDiscovery({ onNext, onBack }: Step2Props) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <Bluetooth size={32} className="text-blue-600" />
          </div>
        </div>
        <h2 style={{ color: 'var(--color-content-main)' }} className="text-xl font-bold">
          Preparar Dispositivo
        </h2>
        <p style={{ color: 'var(--color-content-muted)' }} className="text-sm">
          Asegúrate de que tu dispositivo ECultivo esté encendido y en modo de configuración.
        </p>
      </div>

      {/* Instructions */}
      <div className="space-y-4 bg-surface-hover p-4 rounded-xl border border-outline-subtle">
        <div className="flex gap-3">
          <div className="w-6 h-6 rounded-full bg-brand-main text-white flex items-center justify-center text-xs shrink-0">1</div>
          <p className="text-sm text-content-main">Conecta tu dispositivo a la corriente.</p>
        </div>
        <div className="flex gap-3">
          <div className="w-6 h-6 rounded-full bg-brand-main text-white flex items-center justify-center text-xs shrink-0">2</div>
          <p className="text-sm text-content-main">Mantén presionado el botón por 3 segundos hasta que el LED parpadee en azul.</p>
        </div>
        <div className="flex gap-3">
          <div className="w-6 h-6 rounded-full bg-brand-main text-white flex items-center justify-center text-xs shrink-0">3</div>
          <p className="text-sm text-content-main">Asegúrate de que el Bluetooth de tu teléfono/PC esté activado.</p>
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
          Atrás
        </button>
        <button
          onClick={onNext}
          style={{
            backgroundColor: 'var(--color-brand-main)',
            color: 'white',
          }}
          className="flex-1 py-3 font-semibold rounded-lg transition-colors hover:opacity-90"
        >
          Buscar Dispositivo
        </button>
      </div>
    </div>
  );
}
