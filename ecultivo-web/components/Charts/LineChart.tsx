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
  color: string;
  maxValue: number;
  stepValue: number;
  suffix: string; // Puede ser "%" o "°C"
}

export const LineChart = ({ 
  data, 
  color, 
  maxValue, 
  stepValue, 
  suffix 
}: LineChartComponentProps) => {
  
  // Generamos el ID del degradado dinámicamente
  const gradientId = `grad_${color.replace('#', '')}`;
  
  // Calculamos el ancho mínimo para habilitar el scroll (igual que en las barras)
  const minChartWidth = Math.max(data.length * 50, 400); // 50px de espacio por punto

  // Calculamos cuántas secciones (ticks) tendrá el eje Y
  // Le sumamos 1 porque Recharts cuenta el 0 como un tick
  const ticksCount = Math.floor(maxValue / stepValue) + 1;

  // --- TOOLTIP PERSONALIZADO (El "Pointer") ---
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
    // Contenedor con scroll horizontal
    <div className="w-full overflow-x-auto overflow-y-hidden no-scrollbar pb-2">
      <div style={{ minWidth: minChartWidth, height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          
          {/* Usamos AreaChart en lugar de LineChart para poder pintar el degradado debajo */}
          <AreaChart
            data={data}
            margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
          >
            {/* --- DEFINICIÓN DEL DEGRADADO (MAGIA SVG NATIVA) --- */}
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* Cuadrícula punteada horizontal */}
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            
            {/* Eje X */}
            <XAxis 
              dataKey="label" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10 }}
              dy={10} 
            />
            
            {/* Eje Y */}
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10 }}
              domain={[0, maxValue]} // Forzamos el valor máximo
              tickCount={ticksCount} // Controlamos los saltos (steps)
              tickFormatter={(val) => `${val}${suffix}`} // Agrega el sufijo al eje Y
            />
            
            {/* Tooltip y la línea vertical (Pointer) */}
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: 'lightgray', strokeWidth: 2 }} // Esto simula el pointerStripColor
            />
            
            {/* --- LA LÍNEA Y EL ÁREA --- */}
            <Area 
              type="monotone" // Esto equivale a "curved"
              dataKey="value" 
              stroke={color} 
              strokeWidth={3} // thickness={3}
              fillOpacity={1} 
              fill={`url(#${gradientId})`} // Conectamos con el degradado
              dot={false} // hideDataPoints (oculta los puntos por defecto)
              activeDot={{ r: 6, fill: color, stroke: '#fff', strokeWidth: 2 }} // Muestra un punto bonito solo al hacer hover
            />
          </AreaChart>
          
        </ResponsiveContainer>
      </div>
    </div>
  );
};