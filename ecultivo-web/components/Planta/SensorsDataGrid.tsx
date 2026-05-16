"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Thermometer, CloudRain, Droplets, Sun, Activity, Wind, Cpu, Cloud, Loader2, CloudOff, Zap, Waves, FlaskConical, Beaker, Microscope, CircleDot } from 'lucide-react';
import { SensorCard } from './SensorCard';
import { getSocket } from '@/lib/socket';

// Mapeo para convertir las llaves del Socket a nombres amigables del grid
const SOCKET_TO_NAME: Record<string, string> = {
  temp_aire: 'Temperatura del Aire',
  hum_aire: 'Humedad del Aire',
  hum_tierra: 'Humedad de la Tierra',
  luz: 'Intensidad Lumínica',
  temp_tierra: 'Temperatura de la Tierra',
  lluvia: 'Detección de Lluvia',
  gas: 'Sensor de Gas (Calidad del Aire)',
  conductividad: 'Conductividad Eléctrica',
  salinidad: 'Salinidad',
  ph: 'Nivel de pH',
  nitrogeno: 'Nitrógeno (N)',
  fosforo: 'Fósforo (P)',
  potasio: 'Potasio (K)'
};

// Las clases ahora usan directamente los nombres definidos en tu @theme
const SENSOR_STYLES: Record<string, { icon: React.ElementType; colorClass: string; bgClass: string }> = {
  'Temperatura del Aire': { icon: Thermometer, colorClass: 'text-sensor-airtemp-icon', bgClass: 'bg-sensor-airtemp-bg' },
  'Humedad del Aire': { icon: Cloud, colorClass: 'text-sensor-airhum-icon', bgClass: 'bg-sensor-airhum-bg' },
  'Humedad de la Tierra': { icon: Droplets, colorClass: 'text-sensor-soilhum-icon', bgClass: 'bg-sensor-soilhum-bg' },
  'Intensidad Lumínica': { icon: Sun, colorClass: 'text-sensor-light-icon', bgClass: 'bg-sensor-light-bg' },
  'Temperatura de la Tierra': { icon: Thermometer, colorClass: 'text-sensor-soiltemp-icon', bgClass: 'bg-sensor-soiltemp-bg' },
  'Detección de Lluvia': { icon: CloudRain, colorClass: 'text-sensor-rain-icon', bgClass: 'bg-sensor-rain-bg' },
  'Sensor de Gas (Calidad del Aire)': { icon: Wind, colorClass: 'text-sensor-gas-icon', bgClass: 'bg-sensor-gas-bg' },
  'Conductividad Eléctrica': { icon: Zap, colorClass: 'text-sensor-conductivity-icon', bgClass: 'bg-sensor-conductivity-bg' },
  'Salinidad': { icon: Waves, colorClass: 'text-sensor-salinity-icon', bgClass: 'bg-sensor-salinity-bg' },
  'Nivel de pH': { icon: FlaskConical, colorClass: 'text-sensor-ph-icon', bgClass: 'bg-sensor-ph-bg' },
  'Nitrógeno (N)': { icon: Beaker, colorClass: 'text-sensor-n-icon', bgClass: 'bg-sensor-n-bg' },
  'Fósforo (P)': { icon: Microscope, colorClass: 'text-sensor-p-icon', bgClass: 'bg-sensor-p-bg' },
  'Potasio (K)': { icon: CircleDot, colorClass: 'text-sensor-k-icon', bgClass: 'bg-sensor-k-bg' },
};


// Usamos colores semánticos por defecto para mantener consistencia con el tema
const DEFAULT_STYLE = { icon: Cpu, colorClass: 'text-content-muted', bgClass: 'bg-outline-subtle' };

interface SensorReadingsGridProps {
  dispositivoId: string;
}

export const SensorReadingsGrid = ({ dispositivoId }: SensorReadingsGridProps) => {
  const [readings, setReadings] = useState<any[]>([]);
  const [macAddress, setMacAddress] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // 1. Efecto para la carga inicial vía API
  useEffect(() => {
    const fetchLecturas = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/sensores/${dispositivoId}/ultimas`, {
          credentials: 'include'
        });
        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.mensaje || 'Error cargando sensores');
        }

        if (json.datos) setReadings(json.datos);
        if (json.mac_address) setMacAddress(json.mac_address);
        setLastUpdate(new Date());
      } catch (error: any) {
        console.error("Error cargando sensores:", error.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (dispositivoId) fetchLecturas();
  }, [dispositivoId]);

  // 2. Efecto para actualizaciones en TIEMPO REAL vía Socket.io
  useEffect(() => {
    if (!dispositivoId) return;

    const socket = getSocket();
    socket.emit('join-device', dispositivoId);

    const handleNewMeasurement = (data: any) => {
      // Solo procesamos si es para este dispositivo/registro específico
      if (data.dispositivo_id !== dispositivoId) return;

      console.log("⚡ Actualización recibida en Grid:", data);
      setLastUpdate(new Date());

      setReadings(prevReadings => {
        // Creamos una copia de las lecturas actuales
        const updatedReadings = [...prevReadings];

        // Recorremos las propiedades del mensaje del socket
        Object.keys(data).forEach(key => {
          const friendlyName = SOCKET_TO_NAME[key];
          if (friendlyName) {
            // Buscamos el sensor en nuestro estado actual por su nombre
            const sensorIndex = updatedReadings.findIndex(r => r.nombre === friendlyName);
            if (sensorIndex !== -1) {
              // Actualizamos el valor manteniendo el resto de propiedades (unidad, id, etc)
              updatedReadings[sensorIndex] = {
                ...updatedReadings[sensorIndex],
                valor: data[key]
              };
            }
          }
        });

        return updatedReadings;
      });
    };

    socket.on('new-measurement', handleNewMeasurement);

    return () => {
      socket.off('new-measurement', handleNewMeasurement);
    };
  }, [dispositivoId]);

  // Forzar re-renderizado para actualizar el estado "En Vivo" cada 30 segundos
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const isOnline = lastUpdate && (Date.now() - lastUpdate.getTime() < 1200000); // 20 minutos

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
        <div className="flex items-center">
          <h3 className="text-lg font-bold text-content-main">Lecturas Actuales</h3>
          {/* Badge de Tiempo Real dinámico */}
          {isOnline ? (
            <span className="ml-3 px-2 py-0.5 rounded-full bg-success-subtle text-success-main text-[10px] font-bold uppercase tracking-wider animate-pulse">
              En Vivo
            </span>
          ) : (
            <span className="ml-3 px-2 py-0.5 rounded-full bg-outline-subtle text-content-muted text-[10px] font-bold uppercase tracking-wider">
              Desconectado
            </span>
          )}
        </div>
        <Link
          href={`/planta/${dispositivoId}/analytics`}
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