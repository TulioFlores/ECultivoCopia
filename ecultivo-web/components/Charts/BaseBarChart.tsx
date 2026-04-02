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
  // Recharts nos pasa props (active, payload) cuando pasamos el mouse
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 px-3 py-2 rounded-lg items-center justify-center shadow-md">
          <p className="text-white text-xs font-bold m-0">
            {payload[0].value}{suffix}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    // Contenedor principal con scroll horizontal (overflow-x-auto)
    <div className="w-full overflow-x-auto overflow-y-hidden no-scrollbar pb-2">
      {/* Contenedor que fuerza el ancho mínimo para que las barras no se aplasten */}
      <div style={{ minWidth: minChartWidth > 400 ? minChartWidth : '100%', height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 10, left: -20, bottom: 0 }} // Ajuste de márgenes
          >
            {/* Reglas de fondo dashed (rulesType="dashed") */}
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            
            {/* Eje X (xAxisThickness={0} -> axisLine={false}, tickLine={false}) */}
            <XAxis 
              dataKey="label" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10 }}
              dy={10} // Empuja el texto un poco hacia abajo
            />
            
            {/* Eje Y (noOfSections=4 se maneja con tickCount={5} [incluye el 0]) */}
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10 }}
              tickCount={5}
            />
            
            {/* Tooltip al pasar el cursor o tocar */}
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ fill: 'rgba(243, 244, 246, 0.4)' }} // Sombra gris sutil al hacer hover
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