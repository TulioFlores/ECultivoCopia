"use client";

import React, { useState, useEffect } from 'react';
import { Sun, Loader2 } from 'lucide-react';
import { BaseBarChart } from '../Charts/BaseBarChart';
import { getSocket } from '@/lib/socket';

interface LuminosidadProps {
  dispositivoId: string;
  sensorCode?: string;
  rango?: 'realtime' | '24h' | '7d' | '30d';
  datos?: { value: number, label: string }[];
  cargando?: boolean;
}

export const Luminosidad = ({
  dispositivoId,
  sensorCode = 'LUZ',
  rango = '30d',
  datos,
  cargando
}: LuminosidadProps) => {

  // Modo controlado: el padre (AnalyticsGrid) trae los datos en UNA petición
  const esControlado = datos !== undefined;

  const [chartData, setChartData] = useState<{ value: number, label: string }[]>(esControlado ? (datos ?? []) : []);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(!esControlado);

  const chartColor = "var(--color-sensor-light-icon)";
  const socketProp = 'luz';

  useEffect(() => {
    // 0. Modo controlado: solo sincronizamos las props, sin fetch ni socket
    if (esControlado) {
      setChartData(datos ?? []);
      if (datos && datos.length > 0) {
        const ultimo = datos[datos.length - 1].value;
        setCurrentValue(ultimo !== null && ultimo !== undefined ? ultimo.toString() : "0");
      } else {
        setCurrentValue("0");
      }
      return;
    }

    const fetchDatos = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/sensores/${dispositivoId}/grafica/${sensorCode}?rango=${rango}`,
          { credentials: 'include' }
        );
        const json = await response.json();
        if (json.datos) {
          setChartData(json.datos);
          if (json.datos.length > 0) {
            setCurrentValue(json.datos[json.datos.length - 1].value.toString());
          }
        }
      } catch (error: any) {
        console.error(`Error cargando datos:`, error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDatos();

    if (rango === 'realtime') {
      const socket = getSocket();
      socket.emit('join-device', dispositivoId);

      const handleNewMeasurement = (data: any) => {
        if (data.dispositivo_id === dispositivoId && data[socketProp] !== undefined) {
          const newValue = {
            value: data[socketProp],
            label: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          };

          setChartData(prev => {
            const newData = [...prev, newValue];
            return newData.length > 20 ? newData.slice(newData.length - 20) : newData;
          });
          setCurrentValue(data[socketProp].toString());
        }
      };

      socket.on('new-measurement', handleNewMeasurement);
      return () => {
        socket.off('new-measurement', handleNewMeasurement);
      };
    }
  }, [dispositivoId, sensorCode, rango, datos, esControlado]);

  // 4. ESTADO: CARGANDO
  if (isLoading || (esControlado && cargando)) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Loader2 size={32} className="animate-spin text-sensor-light-icon" />
        <p className="text-content-muted mt-3 font-medium text-sm">Midiendo luz...</p>
      </div>
    );
  }

  // 4. ESTADO: VACÍO
  if (chartData.length === 0) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Sun size={32} className="text-content-muted" />
        <p className="text-content-muted font-medium text-center mt-3 text-sm">
          Aún no hay mediciones de luz.
        </p>
      </div>
    );
  }

  // 5. ESTADO: PRINCIPAL
  return (
    <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle overflow-hidden w-full transition-colors">

      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          {/* Icono conectado a clases generadas automáticamente por Tailwind v4 */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-sensor-light-bg text-sensor-light-icon">
            <Sun size={20} />
          </div>
          <div>
            <h3 className="text-content-muted font-medium text-sm">Luminosidad</h3>
            <div className="flex items-center mt-0.5">
              {/* Punto de estado adaptativo */}
              <div className="w-2 h-2 rounded-full bg-sensor-light-icon mr-1.5" />
              <span className="text-sensor-light-icon font-medium text-xs">Adecuada</span>
            </div>
          </div>
        </div>

        {/* Valor actual */}
        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-content-main tracking-tight">{currentValue}</span>
          <span className="text-sm font-semibold text-content-muted ml-1">lux</span>
        </div>
      </div>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <div className="mt-2 -mx-2">
        <BaseBarChart
          data={chartData}
          color={chartColor}
          suffix=" lux"
        />
      </div>

    </div>
  );
};