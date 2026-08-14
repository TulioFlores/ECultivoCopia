"use client";

import { useState, useEffect } from 'react';
import { getSocket } from '@/lib/socket';
import type { TimeRangeOption } from './RangoTiempo';

export type DatoGrafica = { value: number; label: string };

export const SENSORES_COLUMNAS = [
  'temp_aire',
  'hum_aire',
  'hum_tierra',
  'temp_tierra',
  'luz',
  'lluvia',
  'gas',
  'ph',
  'nitrogeno',
  'fosforo',
  'potasio',
  'conductividad',
  'salinidad'
] as const;

export type SensoresGraficas = Partial<Record<typeof SENSORES_COLUMNAS[number], DatoGrafica[]>>;

type NewMeasurementPayload = {
  dispositivo_id: string;
  [key: string]: unknown;
};

/**
 * Obtiene las gráficas de TODOS los sensores en UNA sola petición
 * (GET /api/sensores/:dispositivoId/graficas?rango=...) y, en modo
 * 'realtime', se suscribe UNA sola vez al socket para actualizarlas.
 * Esto reemplaza las ~13 peticiones + 13 sockets por tarjeta.
 */
export const useSensoresGraficas = (dispositivoId: string, rango: TimeRangeOption) => {
  const [sensores, setSensores] = useState<SensoresGraficas | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setSensores(null);

    const fetchDatos = async () => {
      try {
        const response = await fetch(
          `/api/sensores/${dispositivoId}/graficas?rango=${rango}`,
          { credentials: 'include' }
        );
        const json = await response.json();
        if (!activo) return;

        if (json.sensores) {
          setSensores(json.sensores);
        } else {
          setSensores({});
        }
      } catch (error) {
        console.error(`Error cargando gráficas:`, error instanceof Error ? error.message : error);
        if (activo) setSensores({});
      } finally {
        if (activo) setCargando(false);
      }
    };

    fetchDatos();

    if (rango === 'realtime') {
      const socket = getSocket();
      socket.emit('join-device', dispositivoId);

      const handleNewMeasurement = (data: NewMeasurementPayload) => {
        if (data.dispositivo_id !== dispositivoId) return;

        setSensores(prev => {
          const base = prev ?? {};
          const next: SensoresGraficas = { ...base };
          const label = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

          for (const key of SENSORES_COLUMNAS) {
            const raw = data[key];
            if (raw !== undefined && raw !== null && typeof raw === 'number') {
              const actuales = next[key] ?? [];
              const nuevos = [...actuales, { value: raw, label }];
              next[key] = nuevos.length > 20 ? nuevos.slice(nuevos.length - 20) : nuevos;
            }
          }

          return next;
        });
      };

      socket.on('new-measurement', handleNewMeasurement);
      return () => {
        activo = false;
        socket.off('new-measurement', handleNewMeasurement);
      };
    }

    return () => {
      activo = false;
    };
  }, [dispositivoId, rango]);

  return { sensores, cargando };
};
