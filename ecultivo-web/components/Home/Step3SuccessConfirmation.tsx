'use client';

interface Step3Props {
  formData: {
    plantName: string;
    plantSpecies: string;
    wifiName: string;
  };
  onBack: () => void;
  onSuccess: () => void;
}

export default function Step3SuccessConfirmation({ formData, onBack, onSuccess }: Step3Props) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2C10 2 2 10 2 20C2 30 10 38 20 38C30 38 38 30 38 20C38 10 30 2 20 2ZM16 26L8 18L10.5 15.5L16 21L29.5 7.5L32 10L16 26Z" fill="#44A944" />
          </svg>
        </div>
        <h2 style={{ color: 'var(--color-content-main)' }} className="text-xl font-bold">
          ¡Registro Exitoso!
        </h2>
        <p style={{ color: 'var(--color-content-muted)' }} className="text-sm">
          Tu planta y dispositivo están conectados. El monitoreo comenzará en breve.
        </p>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-center gap-2">
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">✓</div>
      </div>

      {/* Summary Box */}
      <div
        style={{ backgroundColor: 'var(--color-success-subtle)' }}
        className="p-4 rounded-lg space-y-3"
      >
        <div className="flex items-start gap-3">
          <div>
            <p style={{ color: 'var(--color-content-muted)' }} className="text-xs">
              Nombre de la Planta
            </p>
            <p style={{ color: 'var(--color-content-main)' }} className="font-semibold">
              {formData.plantName}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div>
            <p style={{ color: 'var(--color-content-muted)' }} className="text-xs">
              Especie
            </p>
            <p style={{ color: 'var(--color-content-main)' }} className="font-semibold">
              {formData.plantSpecies}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div>
            <p style={{ color: 'var(--color-content-muted)' }} className="text-xs">
              Red Wi-Fi
            </p>
            <p style={{ color: 'var(--color-content-main)' }} className="font-semibold">
              {formData.wifiName}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div>
            <p style={{ color: 'var(--color-content-muted)' }} className="text-xs">
              Estado de Conexión
            </p>
            <p style={{ color: 'var(--color-brand-main)' }} className="font-semibold">
              Conectado
            </p>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-outline-subtle)',
        }}
        className="p-4 rounded-lg border"
      >
        <p style={{ color: 'var(--color-content-main)' }} className="font-semibold text-sm mb-2">
          ¿Qué sigue?
        </p>
        <ul style={{ color: 'var(--color-content-muted)' }} className="text-xs space-y-1">
          <li>Tu dispositivo empezará a recibir datos en 5 minutos</li>
          <li>Recibirás notificaciones cuando la planta necesite atención</li>
          <li>Consulta los datos en tiempo real en el panel de ECultivo</li>
        </ul>
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          style={{
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-brand-main)',
            borderColor: 'var(--color-brand-main)',
          }}
          className="flex-1 py-3 font-semibold rounded-lg border transition-colors hover:opacity-70"
        >
          Registrar Otra Planta
        </button>
        <button
          onClick={onSuccess}
          style={{
            backgroundColor: 'var(--color-brand-main)',
            color: 'var(--theme-tooltip-text)',
          }}
          className="flex-1 py-3 font-semibold rounded-lg transition-colors hover:opacity-90"
        >
          Ir al Panel
        </button>
      </div>
    </div>
  );
}
