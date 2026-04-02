"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
// Importamos los íconos web
import { Thermometer, CloudRain, Droplets, Sun, Activity, Wind, Cpu, CloudOff, Loader2 } from 'lucide-react';
import { SensorCard } from './SensorCard'; // Tu tarjeta (te dejo el código abajo)
import { Icon } from 'next/dist/lib/metadata/types/metadata-types';

// 👇 1. DICCIONARIO DE ESTILOS ADAPTADO A TU GLOBAL.CSS
// Usamos las variables de Tailwind v4 directamente
const SENSOR_STYLES: Record<string, { icon: React.ElementType; colorClass: string; bgClass: string }> = {
  'Temperatura del Aire': { 
    icon: Thermometer, 
    colorClass: 'text-(--color-sensor-airtemp-icon)', 
    bgClass: 'bg-(--color-sensor-airtemp-bg)' 
  },
  'Detección de Lluvia': { 
    icon: CloudRain, 
    colorClass: 'text-(--color-sensor-rain-icon)', 
    bgClass: 'bg-(--color-sensor-rain-bg)' 
  },
  'Humedad de la Tierra': { 
    icon: Droplets, 
    colorClass: 'text-(--color-sensor-soilhum-icon)', 
    bgClass: 'bg-(--color-sensor-soilhum-bg)' 
  },
  'Intensidad Lumínica': { 
    icon: Sun, 
    colorClass: 'text-(--color-sensor-light-icon)', 
    bgClass: 'bg-(--color-sensor-light-bg)' 
  },
  'Temperatura de la Tierra': { 
    icon: Activity, 
    colorClass: 'text-(--color-sensor-soiltemp-icon)', 
    bgClass: 'bg-(--color-sensor-soiltemp-bg)' 
  },
  'Sensor de Gas (Calidad del Aire)': { 
    icon: Wind, 
    colorClass: 'text-(--color-sensor-gas-icon)', 
    bgClass: 'bg-(--color-sensor-gas-bg)' 
  },
};

const DEFAULT_STYLE = { 
  icon: Cpu, 
  colorClass: 'text-(--color-gray-400)', 
  bgClass: 'bg-(--color-gray-100)' 
};

interface SensorReadingsGridProps {
  usuarioId: string;
  dispositivoId: string;
}

export const SensorReadingsGrid = ({ usuarioId, dispositivoId }: SensorReadingsGridProps) => {
  const [readings, setReadings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLecturas = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `http://127.0.0.1:3000/api/sensores/usuario/${usuarioId}/dispositivo/${dispositivoId}/ultimas`
        );
        const json = await response.json();
        
        if (json.datos) {
          setReadings(json.datos);
        }
      } catch (error) {
        console.error("Error cargando sensores:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (usuarioId && dispositivoId) fetchLecturas();
  }, [usuarioId, dispositivoId]);

  // Renderizado de carga
  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-(--color-gray-100) flex flex-col items-center justify-center">
        {/* Loader2 animate-spin reemplaza al ActivityIndicator de móvil */}
        <Loader2 className="animate-spin text-(--color-primary-green-500) mb-3" size={28} />
        <p className="text-(--color-gray-400) text-sm font-medium">Sincronizando sensores...</p>
      </div>
    );
  }

  // Renderizado si no hay datos
  if (readings.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-(--color-gray-100) flex flex-col items-center justify-center">
        <CloudOff className="text-(--color-gray-300) mb-3" size={32} />
        <p className="text-(--color-gray-400) text-sm font-medium">Sin lecturas recientes</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-(--color-gray-100)">
      
      {/* Cabecera */}
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-lg font-bold text-(--color-gray-800)">Lecturas Actuales</h3>
        <Link 
          href="/analytics" 
          className="text-(--color-primary-green-600) text-sm font-semibold hover:text-(--color-primary-green-700) transition-colors"
        >
          Ver Historial
        </Link>
      </div>

      {/* Grid de Sensores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"> 
        {/* En web usamos CSS Grid (grid-cols-*) que es mucho más limpio que flex-wrap */}
        
        {readings.map((sensor, index) => {
          const style = SENSOR_STYLES[sensor.nombre] || DEFAULT_STYLE;
          const IconComponent = style.icon;
          
          return (
            <SensorCard
              key={index}
              Icon={IconComponent}
              label={sensor.nombre}
              value={`${sensor.valor} ${sensor.unidad_medida}`}
              colorClass={style.colorClass}
              bgClass={style.bgClass}
            />
          );
        })}

      </div>
    </div>
  );
};