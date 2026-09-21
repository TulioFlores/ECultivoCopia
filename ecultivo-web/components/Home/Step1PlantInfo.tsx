'use client';

import { Camera, BookOpen, Loader2, ChevronDown } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import UbicacionCultivo from '../Clima/UbicacionCultivo';
import type { ConfiguracionClima } from '@/lib/clima';

interface Step1Props {
  formData: {
    plantName: string;
    plantSpecies: string;
    scientificName: string;
    photo: File | null;
    configuracionClima: ConfiguracionClima;
  };
  setFormData: (data: any) => void;
  onNext: () => void;
}

export default function Step1PlantInfo({ formData, setFormData, onNext }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Cerrar sugerencias al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Lógica para buscar sugerencias en la BD
  useEffect(() => {
    const fetchSuggestions = async () => {
      // Si ya tenemos un nombre científico, significa que ya seleccionamos una especie
      // de la lista, por lo tanto no debemos volver a mostrar sugerencias.
      if (formData.scientificName) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      const term = formData.plantSpecies.trim();
      
      if (term.length < 1) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`/api/especies/buscar?nombre=${encodeURIComponent(term)}`);
        const json = await response.json();
        
        if (response.ok && json.datos) {
          setSuggestions(json.datos);
          setShowSuggestions(json.datos.length > 0);
        }
      } catch (error) {
        console.error("Error buscando sugerencias:", error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [formData.plantSpecies, formData.scientificName]);

  const handleSelectSuggestion = (specie: any) => {
    setFormData({
      ...formData,
      plantSpecies: specie.nombre_comun,
      scientificName: specie.nombre_cientifico
    });
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, photo: file });
    }
  };

  const isValid = formData.plantName.trim() !== '' && formData.plantSpecies.trim() !== '' && formData.scientificName.trim() !== '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 bg-success-subtle rounded-full flex items-center justify-center">
             <BookOpen className="text-brand-main" size={24} />
          </div>
        </div>
        <h2 style={{ color: 'var(--color-content-main)' }} className="text-xl font-bold">
          Información de la Planta
        </h2>
        <p style={{ color: 'var(--color-content-muted)' }} className="text-sm">
          Ingresa los datos básicos para identificar tu cultivo
        </p>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-center gap-2">
        <div style={{ backgroundColor: 'var(--color-brand-main)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold">1</div>
        <div style={{ backgroundColor: 'var(--color-outline-strong)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 text-sm font-semibold">2</div>
        <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 text-sm font-semibold">3</div>
        <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 text-sm font-semibold">4</div>
        <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-4 h-1 rounded" />
        <div style={{ backgroundColor: 'var(--color-outline-subtle)' }} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 text-sm font-semibold">5</div>
      </div>

      {/* Form Section */}
      <div className="space-y-4">
        {/* Plant Alias */}
        <div className="space-y-2">
          <label style={{ color: 'var(--color-content-main)' }} className="block text-sm font-semibold">
            Apodo de la Planta *
          </label>
          <input
            type="text"
            placeholder="ej. Mi Albahaca de la cocina"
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

        {/* Common Name with Autocomplete */}
        <div className="space-y-2 relative" ref={containerRef}>
          <label style={{ color: 'var(--color-content-main)' }} className="block text-sm font-semibold">
            Especie (Nombre Común) *
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Escribe para buscar (ej. Tomate)"
              value={formData.plantSpecies}
              onChange={(e) => {
                setFormData({ ...formData, plantSpecies: e.target.value, scientificName: '' });
                setShowSuggestions(true);
              }}
              style={{
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-content-main)',
                borderColor: 'var(--color-outline-subtle)',
              }}
              className="w-full px-3 py-2 rounded-lg border placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {loading ? (
                <Loader2 className="animate-spin text-brand-main" size={16} />
              ) : (
                <ChevronDown className="text-content-muted" size={16} />
              )}
            </div>
          </div>

          {/* Advertencia si no hay selección válida */}
          {formData.plantSpecies.length > 0 && !formData.scientificName && !loading && !showSuggestions && (
            <p className="text-[10px] text-error-main font-medium mt-1">
              ⚠️ Por favor selecciona una especie de la lista de sugerencias.
            </p>
          )}

          {/* Sugerencias Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div 
              style={{ 
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-outline-subtle)'
              }}
              className="absolute z-50 w-full mt-1 rounded-lg border shadow-lg max-h-48 overflow-y-auto"
            >
              {suggestions.map((s, index) => (
                <div
                  key={index}
                  onClick={() => handleSelectSuggestion(s)}
                  className="px-4 py-2 hover:bg-success-subtle cursor-pointer transition-colors border-b last:border-b-0"
                  style={{ borderColor: 'var(--color-outline-subtle)' }}
                >
                  <p style={{ color: 'var(--color-content-main)' }} className="text-sm font-medium">
                    {s.nombre_comun}
                  </p>
                  <p style={{ color: 'var(--color-content-muted)' }} className="text-xs italic">
                    {s.nombre_cientifico}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scientific Name (Read Only) */}
        <div className="space-y-2">
          <label style={{ color: 'var(--color-content-muted)' }} className="block text-sm font-semibold">
            Nombre Científico
          </label>
          <input
            type="text"
            readOnly
            value={formData.scientificName}
            placeholder="Selecciona una especie de la lista"
            style={{
              backgroundColor: 'var(--color-outline-subtle)',
              color: 'var(--color-content-muted)',
              borderColor: 'var(--color-outline-subtle)',
              fontStyle: 'italic'
            }}
            className="w-full px-3 py-2 rounded-lg border text-sm cursor-not-allowed outline-none"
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
            className="w-full px-4 py-4 rounded-lg border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-2 transition-colors hover:opacity-70"
          >
            <Camera size={24} style={{ color: 'var(--color-content-muted)' }} />
            <span style={{ color: 'var(--color-content-muted)' }} className="text-xs text-center">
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
      <UbicacionCultivo nombrePlanta={formData.plantName} value={formData.configuracionClima} onChange={value => setFormData((prev: Step1Props['formData']) => ({ ...prev, configuracionClima: value }))} />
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
