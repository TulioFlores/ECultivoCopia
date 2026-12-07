"use client";

import React, { useState, useEffect } from 'react';
import { LucideIcon, Loader2 } from 'lucide-react';
import { LineChart } from '../Charts/LineChart';
import { ComparisonChart } from '../Charts/ComparisonChart';
import { BaseBarChart } from '../Charts/BaseBarChart';
import { getSocket } from '@/lib/socket';

export interface SensorChartCardProps {
  dispositivoId: string;
  sensorCode: string;
  label: string;
  unit: string;
  icon: LucideIcon;
  socketProp: string;
  colorVar: string;
  bgVar: string;
  iconColorVar: string;
  maxVal: number;
  stepVal: number;
  rango?: 'realtime' | '24h' | '7d' | '30d';
  datos?: { value: number; label: string }[];
  cargando?: boolean;
  chartType?: 'line' | 'bar';
  statusLabel?: string;
  statusColor?: string;
  statusBg?: string;
  loadingMessage?: string;
  emptyMessage?: string;
  comparacion?: { actual: any[]; anterior: any[] } | null;
}

type SensorStatus = { label: string; color: string; bg: string };

function estadoSegunValor(sensorCode: string, value: number | null, fallback: SensorStatus): SensorStatus {
  if (value == null || !Number.isFinite(value)) {
    return { label: 'Sin datos', color: 'text-zinc-500', bg: 'bg-zinc-400' };
  }

  if (sensorCode === 'HUM_TIERRA' || sensorCode === 'HUM_AIRE') {
    if (value <= 0) return { label: 'Sin humedad', color: 'text-red-600', bg: 'bg-red-500' };
    if (value < 30) return { label: 'Humedad baja', color: 'text-red-600', bg: 'bg-red-500' };
    if (value > 85) return { label: 'Humedad alta', color: 'text-amber-600', bg: 'bg-amber-500' };
    return { label: 'Óptimo', color: 'text-green-700', bg: 'bg-green-600' };
  }

  if (sensorCode === 'LUZ' && value <= 0) {
    return { label: 'Sin luz', color: 'text-zinc-600', bg: 'bg-zinc-500' };
  }

  if (sensorCode === 'PH' && value <= 0) {
    return { label: 'Sin datos', color: 'text-zinc-500', bg: 'bg-zinc-400' };
  }

  if (['TEMP_AIRE', 'TEMP_TIERRA'].includes(sensorCode) && value === 0) {
    return { label: 'Temperatura baja', color: 'text-blue-600', bg: 'bg-blue-500' };
  }

  if (['NITROGENO', 'FOSFORO', 'POTASIO', 'CONDUCTIVIDAD', 'SALINIDAD'].includes(sensorCode) && value === 0) {
    return { label: 'Sin lectura', color: 'text-zinc-500', bg: 'bg-zinc-400' };
  }

  return fallback;
}

export const SensorChartCard = ({
  dispositivoId,
  sensorCode,
  label,
  unit,
  icon: Icon,
  socketProp,
  colorVar,
  bgVar,
  iconColorVar,
  maxVal,
  stepVal,
  rango = '30d',
  datos,
  cargando,
  chartType = 'line',
  statusLabel = 'Óptimo',
  statusColor = 'text-success-main',
  statusBg = 'bg-success-main',
  loadingMessage,
  emptyMessage,
  comparacion,
}: SensorChartCardProps) => {

  const esControlado = datos !== undefined;

  const [chartData, setChartData] = useState<{ value: number; label: string }[]>(esControlado ? (datos ?? []) : []);
  const [currentValue, setCurrentValue] = useState<string>("—");
  const [isLoading, setIsLoading] = useState(!esControlado);

  useEffect(() => {
    if (esControlado) {
      setChartData(datos ?? []);
      if (datos && datos.length > 0) {
        const ultimo = datos[datos.length - 1].value;
        setCurrentValue(ultimo != null && Number.isFinite(ultimo) ? ultimo.toString() : "—");
      } else {
        setCurrentValue("—");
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
            const lastValue = json.datos[json.datos.length - 1].value;
            setCurrentValue(lastValue != null && Number.isFinite(lastValue) ? lastValue.toString() : "—");
          }
        }
      } catch (error: any) {
        console.error(`Error cargando datos de ${label}:`, error.message);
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
          setCurrentValue(data[socketProp] != null ? data[socketProp].toString() : "0");
        }
      };

      socket.on('new-measurement', handleNewMeasurement);
      return () => {
        socket.off('new-measurement', handleNewMeasurement);
      };
    }
  }, [dispositivoId, sensorCode, rango, socketProp, datos, esControlado]);

  if (isLoading || (esControlado && cargando)) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Loader2 size={32} className={`animate-spin ${iconColorVar}`} />
        <p className="text-content-muted mt-3 font-medium text-sm">
          {loadingMessage ?? `Cargando ${label.toLowerCase()}...`}
        </p>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Icon size={32} className="text-content-muted" />
        <p className="text-content-muted font-medium text-center mt-3 text-sm">
          {emptyMessage ?? `Sin mediciones de ${label.toLowerCase()}.`}
        </p>
      </div>
    );
  }

  const ultimoDato = chartData[chartData.length - 1]?.value;
  const estado = estadoSegunValor(sensorCode, ultimoDato ?? null, {
    label: statusLabel,
    color: statusColor,
    bg: statusBg,
  });

  return (
    <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle overflow-hidden w-full transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${bgVar} ${iconColorVar}`}>
            <Icon size={20} />
          </div>
          <div>
            <h3 className="text-content-muted font-medium text-sm">{label}</h3>
            <div className="flex items-center mt-0.5">
              <div className={`w-2 h-2 rounded-full ${estado.bg} mr-1.5`} />
              <span className={`${estado.color} font-medium text-xs`}>{estado.label}</span>
            </div>
          </div>
        </div>

        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-content-main tracking-tight">{currentValue}</span>
          <span className="text-lg font-semibold text-content-muted ml-1">{unit}</span>
        </div>
      </div>

      <div className="mt-2 -mx-2">
        {comparacion ? (
          <ComparisonChart
            actual={comparacion.actual}
            anterior={comparacion.anterior}
            color={colorVar}
            maxValue={maxVal}
            stepValue={stepVal}
            suffix={` ${unit}`}
          />
        ) : chartType === 'bar' ? (
          <BaseBarChart data={chartData} color={colorVar} suffix={` ${unit}`} />
        ) : (
          <LineChart
            data={chartData}
            color={colorVar}
            maxValue={maxVal}
            stepValue={stepVal}
            suffix={` ${unit}`}
          />
        )}
      </div>
    </div>
  );
};
