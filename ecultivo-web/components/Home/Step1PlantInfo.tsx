'use client';

import { Camera } from 'lucide-react';

interface Step1Props {
  formData: {
    plantName: string;
    plantSpecies: string;
    photo: File | null;
  };
  setFormData: (data: any) => void;
  onNext: () => void;
}

export default function Step1PlantInfo({ formData, setFormData, onNext }: Step1Props) {
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, photo: file });
    }
  };

  const isValid = formData.plantName.trim() !== '' && formData.plantSpecies.trim() !== '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2L24 12H34L26 17L30 27L20 22L10 27L14 17L6 12H16L20 2Z" fill="#44A944" />
          </svg>
        </div>
        <h2 style={{ color: 'var(--color-content-main)' }} className="text-xl font-bold">
          Registrar Planta y Dispositivo
        </h2>
        <p style={{ color: 'var(--color-content-muted)' }} className="text-sm">
          Conecta la planta con un dispositivo ECultivo para recibir información de cuidado en tiempo real
        </p>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-center gap-2">
        <div
          style={{ backgroundColor: 'var(--color-brand-main)' }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
        >
          1
        </div>
        <div style={{ backgroundColor: 'var(--color-outline-strong)' }} className="w-8 h-2 rounded" />
        <div
          style={{ backgroundColor: 'var(--color-outline-subtle)' }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 text-sm font-semibold"
        >
          2
        </div>
        <div style={{ backgroundColor: 'var(--color-outline-strong)' }} className="w-8 h-2 rounded" />
        <div
          style={{ backgroundColor: 'var(--color-outline-subtle)' }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 text-sm font-semibold"
        >
          3
        </div>
      </div>

      {/* Form Section */}
      <div className="space-y-4">
        <div
          style={{ backgroundColor: 'var(--color-primary-subtle)' }}
          className="flex items-start gap-3 p-3 rounded-lg"
        >
          <div>
            <h3 style={{ color: 'var(--color-content-main)' }} className="font-semibold text-sm">
              Información de la Planta
            </h3>
          </div>
        </div>

        {/* Plant Name */}
        <div className="space-y-2">
          <label style={{ color: 'var(--color-content-main)' }} className="block text-sm font-semibold">
            Nombre de la Planta *
          </label>
          <input
            type="text"
            placeholder="ej. Mi Tomate"
            value={formData.plantName}
            onChange={(e) => setFormData({ ...formData, plantName: e.target.value })}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-content-main)',
              borderColor: 'var(--color-outline-subtle)',
            }}
            className="w-full px-3 py-2 rounded-lg border placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0"
          />
        </div>

        {/* Plant Species */}
        <div className="space-y-2">
          <label style={{ color: 'var(--color-content-main)' }} className="block text-sm font-semibold">
            Especie de Planta *
          </label>
          <input
            type="text"
            placeholder="ej. Solanum lycopersicum"
            value={formData.plantSpecies}
            onChange={(e) => setFormData({ ...formData, plantSpecies: e.target.value })}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-content-main)',
              borderColor: 'var(--color-outline-subtle)',
            }}
            className="w-full px-3 py-2 rounded-lg border placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0"
          />
        </div>

        {/* Photo Upload */}
        <div className="space-y-2">
          <label style={{ color: 'var(--color-content-main)' }} className="block text-sm font-semibold">
            Foto de la Planta (Opcional)
          </label>
          <label
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-outline-subtle)',
            }}
            className="w-full px-4 py-6 rounded-lg border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-2 transition-colors hover:opacity-70"
          >
            <Camera size={32} style={{ color: 'var(--color-content-muted)' }} />
            <span style={{ color: 'var(--color-content-muted)' }} className="text-sm text-center">
              {formData.photo ? formData.photo.name : 'Haz clic para subir foto'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Button */}
      <button
        onClick={onNext}
        disabled={!isValid}
        style={{
          backgroundColor: 'var(--color-brand-main)',
          color: 'var(--theme-tooltip-text)',
        }}
        className="w-full py-3 font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
      >
        Siguiente Paso →
      </button>
    </div>
  );
}
