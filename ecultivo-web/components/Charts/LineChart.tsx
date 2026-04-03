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
        // Usamos las clases de Tailwind conectadas a tus variables semánticas
        <div className="bg-tooltip-bg px-3 py-2 rounded-lg items-center justify-center shadow-md border border-outline-subtle transition-colors">
          <p className="text-tooltip-text text-xs font-bold m-0">
            {payload[0].value}{suffix}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full overflow-x-auto overflow-y-hidden no-scrollbar pb-2">
      <div style={{ minWidth: minChartWidth, height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          
          <AreaChart
            data={data}
            margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
          >
            {/* --- DEGRADADO ADAPTATIVO --- */}
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                {/* Se difumina hacia el color de la tarjeta (surface) */}
                <stop offset="95%" stopColor="var(--color-surface)" stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* Cuadrícula semántica */}
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false} 
              stroke="var(--color-outline-subtle)" 
            />
            
            {/* Ejes semánticos */}
            <XAxis 
              dataKey="label" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--color-content-muted)', fontSize: 10 }}
              dy={10} 
            />
            
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--color-content-muted)', fontSize: 10 }}
              domain={[0, maxValue]} 
              tickCount={ticksCount} 
              tickFormatter={(val) => `${val}${suffix}`} 
            />
            
            {/* Tooltip con puntero semántico */}
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: 'var(--color-outline-strong)', strokeWidth: 2 }} 
            />
            
            {/* --- ÁREA PRINCIPAL --- */}
            <Area 
              type="monotone"
              dataKey="value" 
              stroke={color} 
              strokeWidth={3} 
              fillOpacity={1} 
              fill={`url(#${gradientId})`} 
              dot={false} 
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