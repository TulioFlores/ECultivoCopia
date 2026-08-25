"use client";

import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface LineChartComponentProps {
  data: { value: number; label: string }[];
  color: string; // Recibirá algo como "var(--color-sensor-airhum-icon)"
  maxValue: number;
  stepValue: number;
  suffix: string;
}

export const LineChart = ({ 
  data, 
  color, 
  maxValue, 
  stepValue, 
  suffix 
}: LineChartComponentProps) => {
  
  // Limpiamos la variable para generar un ID válido en SVG (sin paréntesis ni guiones)
  // Ejemplo: "var(--color-...)" se convierte en "varcolor..."
  const safeColorId = color.replace(/[^a-zA-Z0-9]/g, '');
  const gradientId = `grad_${safeColorId}`;
  
  const minChartWidth = Math.max(data.length * 50, 400); 
  const ticksCount = Math.floor(maxValue / stepValue) + 1;

  // --- TOOLTIP PERSONALIZADO ---
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-tooltip-bg px-4 py-3 rounded-xl shadow-xl border border-outline-subtle backdrop-blur-sm transition-all animate-in fade-in zoom-in duration-200">
          <p className="text-white opacity-60 text-[10px] font-medium uppercase tracking-wider mb-1">
            {payload[0].payload.label}
          </p>
          <p className="text-white text-lg font-bold m-0 flex items-baseline gap-1">
            {payload[0].value}
            <span className="text-xs font-normal opacity-70">{suffix}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full overflow-hidden">
      <div style={{ width: '100%', height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          
          <AreaChart
            data={data}
            margin={{ top: 10, right: 0, left: 0, bottom: 10 }}
          >
            {/* --- DEGRADADO ADAPTATIVO --- */}
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* Cuadrícula semántica (opcionalmente oculta si quieres minimalismo total) */}
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false} 
              stroke="var(--color-outline-subtle)" 
              opacity={0.3}
            />
            
            {/* Ejes ocultos para minimalismo */}
            <XAxis dataKey="label" hide={true} />
            <YAxis hide={true} domain={[0, maxValue]} />
            
            {/* Tooltip con puntero semántico */}
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '4 4' }} 
            />
            
            {/* --- ÁREA PRINCIPAL --- */}
            <Area 
              type="monotone"
              dataKey="value" 
              stroke={color} 
              strokeWidth={3} 
              fillOpacity={1} 
              fill={`url(#${gradientId})`} 
              // Con 1-2 puntos la línea es invisible: mostrar puntos para datos escasos
              dot={data.length <= 3 ? { r: 4, fill: color, strokeWidth: 0 } : false} 
              activeDot={{ 
                r: 6, 
                fill: color, 
                stroke: 'var(--color-surface)', // Borde blanco/oscuro según el tema
                strokeWidth: 2 
              }} 
            />
          </AreaChart>
          
        </ResponsiveContainer>
      </div>
    </div>
  );
};