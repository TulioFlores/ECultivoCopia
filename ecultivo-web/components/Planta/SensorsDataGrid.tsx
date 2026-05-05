"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Thermometer, CloudRain, Droplets, Sun, Activity, Wind, Cpu, Cloud, Loader2 } from 'lucide-react';
import { SensorCard } from './SensorCard';

// Las clases ahora usan directamente los nombres definidos en tu @theme
const SENSOR_STYLES: Record<string, { icon: React.ElementType; colorClass: string; bgClass: string }> = {
  'Temperatura del Aire': { icon: Thermometer, colorClass: 'text-sensor-airtemp-icon', bgClass: 'bg-sensor-airtemp-bg' },
  'Humedad del Aire': { icon: Cloud, colorClass: 'text-sensor-airhum-icon', bgClass: 'bg-sensor-airhum-bg' },
  'Humedad de la Tierra': { icon: Droplets, colorClass: 'text-sensor-soilhum-icon', bgClass: 'bg-sensor-soilhum-bg' },
  'Intensidad Lumínica': { icon: Sun, colorClass: 'text-sensor-light-icon', bgClass: 'bg-sensor-light-bg' },
  'Temperatura de la Tierra': { icon: Thermometer, colorClass: 'text-sensor-soiltemp-icon', bgClass: 'bg-sensor-soiltemp-bg' },
  'Detección de Lluvia': { icon: CloudRain, colorClass: 'text-sensor-rain-icon', bgClass: 'bg-sensor-rain-bg' },
  'Sensor de Gas (Calidad del Aire)': { icon: Wind, colorClass: 'text-sensor-gas-icon', bgClass: 'bg-sensor-gas-bg' },
};


// Usamos colores semánticos por defecto para mantener consistencia con el tema
const DEFAULT_STYLE = { icon: Cpu, colorClass: 'text-content-muted', bgClass: 'bg-outline-subtle' };

interface SensorReadingsGridProps {
  usuarioId: string;
  dispositivoId: string;
}

export const SensorReadingsGrid = ({ usuarioId, dispositivoId }: SensorReadingsGridProps) => {
  const [readings, setReadings] = useState<any[]>([]);
  const [macAddress, setMacAddress] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLecturas = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/sensores/usuario/${usuarioId}/dispositivo/${dispositivoId}/ultimas`, {
          credentials: 'include'
        });
        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.error || json.message || 'Error cargando sensores');
        }

        if (json.datos) setReadings(json.datos);
        if (json.mac_address) setMacAddress(json.mac_address);
      } catch (error: any) {
        console.error("Error cargando sensores:", error.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (usuarioId && dispositivoId) fetchLecturas();
  }, [usuarioId, dispositivoId]);

  if (isLoading) {
    return (
      <div className="bg-surface p-8 rounded-2xl shadow-sm border border-outline-subtle flex flex-col items-center justify-center w-full h-full min-h-75 transition-colors">
        <Loader2 className="animate-spin text-brand-main mb-3" size={28} />
        <p className="text-content-muted text-sm font-medium">Sincronizando sensores...</p>
      </div>
    );
  }

  if (readings.length === 0) {
    return (
      <div className="bg-surface p-8 rounded-2xl shadow-sm border border-outline-subtle flex flex-col items-center justify-center w-full h-full min-h-75 transition-colors">
        <CloudOff className="text-outline-strong mb-3" size={32} />
        <p className="text-content-muted text-sm font-medium">Sin lecturas recientes</p>
      </div>
    );
  }

  return (
    <div className="bg-surface p-5 rounded-2xl shadow-sm border border-outline-subtle w-full h-full transition-colors">
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-lg font-bold text-content-main">Lecturas Actuales</h3>
        <Link
          href={`/analytics?macAddress=${macAddress}`}
          className="text-brand-main text-sm font-semibold hover:text-brand-hover transition-colors"
        >
          Ver Historial
        </Link>
      </div>


      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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