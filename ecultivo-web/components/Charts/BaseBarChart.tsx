"use client";

import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface BaseBarChartProps {
  data: { value: number; label: string }[];
  color: string;
  suffix: string; // En este caso será " lux"
}

export const BaseBarChart = ({ data, color, suffix }: BaseBarChartProps) => {
  
  // Calculamos un ancho mínimo para habilitar el scroll si hay muchos datos.
  // Ej: 60px por cada barra. Si hay 20 barras, medirá 1200px y hará scroll.
  const minChartWidth = data.length * 60;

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
          <BarChart
            data={data}
            margin={{ top: 10, right: 0, left: 0, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-subtle)" opacity={0.3} />
            
            <XAxis dataKey="label" hide={true} />
            <YAxis hide={true} />
            
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ fill: 'var(--color-outline-subtle)', opacity: 0.1 }} 
            />
            
            {/* Las Barras (roundedTop -> radius={[topL, topR, botR, botL]}) */}
            <Bar 
              dataKey="value" 
              radius={[4, 4, 0, 0]} 
              barSize={18} // barWidth={18}
              animationDuration={1000} // isAnimated={true}
            >
              {/* Le pasamos el color a cada barra */}
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};