"use client";

import React, { useState, useEffect } from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Timer, AlertTriangle, Loader2 } from 'lucide-react';

interface PredictionPoint {
  tiempo: string;
  horas_para_estres: number | null;
  prediccion: string;
  confianza: number | null;
}

interface ForecastChartProps {
  dispositivoId: string;
  horasActuales?: number | null;
}

const CRITICAL_THRESHOLD = 4;

const formatTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const horas = d.horas_para_estres;
  const isCritical = horas != null && horas < CRITICAL_THRESHOLD;

  return (
    <div className="bg-tooltip-bg px-4 py-3 rounded-xl shadow-xl border border-outline-subtle backdrop-blur-sm">
      <p className="text-white opacity-60 text-[10px] font-medium uppercase tracking-wider mb-1">
        {new Date(d.tiempo).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
      </p>
      <p className={`text-lg font-bold m-0 ${isCritical ? 'text-red-400' : 'text-white'}`}>
        {horas != null ? `${horas.toFixed(1)}h` : 'N/A'}
        <span className="text-xs font-normal opacity-70 ml-1">restantes</span>
      </p>
      <p className="text-white text-xs opacity-50 mt-1">
        Predicción: {d.prediccion}
      </p>
    </div>
  );
};

export const ForecastChart = ({ dispositivoId, horasActuales }: ForecastChartProps) => {
  const [data, setData] = useState<PredictionPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistorial = async () => {
      try {
        const res = await fetch(`/api/dispositivos/${dispositivoId}/predicciones?limit=50`, {
          credentials: 'include',
        });
        const json = await res.json();
        if (json.datos) {
          setData(json.datos.reverse());
        }
      } catch (e) {
        console.error('Error cargando historial de predicciones:', e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistorial();
  }, [dispositivoId]);

  if (isLoading) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center">
        <Loader2 size={28} className="animate-spin text-content-muted" />
        <p className="text-content-muted mt-2 text-sm font-medium">Cargando pronóstico...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center">
        <Timer size={28} className="text-content-muted" />
        <p className="text-content-muted mt-2 text-sm font-medium text-center">
          Sin datos de pronóstico aún.
        </p>
        <p className="text-content-muted text-xs mt-1 text-center opacity-60">
          La tendencia aparecerá cuando el ML genere predicciones.
        </p>
      </div>
    );
  }

  const lastValue = data[data.length - 1]?.horas_para_estres;
  const isCritical = lastValue != null && lastValue < CRITICAL_THRESHOLD;
  const maxHoras = Math.max(...data.map((d) => d.horas_para_estres ?? 0), CRITICAL_THRESHOLD + 2);

  return (
    <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle overflow-hidden w-full transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
            isCritical ? 'bg-red-100' : 'bg-green-100'
          }`}>
            {isCritical ? (
              <AlertTriangle size={20} className="text-red-500" />
            ) : (
              <Timer size={20} className="text-green-600" />
            )}
          </div>
          <div>
            <h3 className="text-content-muted font-medium text-sm">Pronóstico de Estrés</h3>
            <div className="flex items-center mt-0.5">
              <div className={`w-2 h-2 rounded-full mr-1.5 ${isCritical ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
              <span className={`font-medium text-xs ${isCritical ? 'text-red-500' : 'text-green-600'}`}>
                {isCritical ? 'Crítico' : 'Estable'}
              </span>
            </div>
          </div>
        </div>

        {lastValue != null && (
          <div className="flex items-baseline text-right">
            <span className={`text-3xl font-bold tracking-tight ${isCritical ? 'text-red-500' : 'text-content-main'}`}>
              {lastValue.toFixed(1)}
            </span>
            <span className="text-lg font-semibold text-content-muted ml-1">h</span>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="mt-2 -mx-2">
        <div style={{ width: '100%', height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: -10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="gradForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={isCritical ? '#ef4444' : '#22c55e'} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={isCritical ? '#ef4444' : '#22c55e'} stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--color-outline-subtle)"
                opacity={0.3}
              />

              <XAxis
                dataKey="tiempo"
                tickFormatter={formatTime}
                tick={{ fontSize: 10, fill: 'var(--color-content-muted)' }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, maxHoras]}
                tick={{ fontSize: 10, fill: 'var(--color-content-muted)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}h`}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* Reference line at critical threshold */}
              <ReferenceLine
                y={CRITICAL_THRESHOLD}
                stroke="#ef4444"
                strokeDasharray="6 4"
                strokeWidth={1.5}
                label={{
                  value: `${CRITICAL_THRESHOLD}h`,
                  position: 'right',
                  fill: '#ef4444',
                  fontSize: 10,
                  fontWeight: 600,
                }}
              />

              <Area
                type="monotone"
                dataKey="horas_para_estres"
                stroke={isCritical ? '#ef4444' : '#22c55e'}
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#gradForecast)"
                dot={false}
                activeDot={{
                  r: 6,
                  fill: isCritical ? '#ef4444' : '#22c55e',
                  stroke: 'var(--color-surface)',
                  strokeWidth: 2,
                }}
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
