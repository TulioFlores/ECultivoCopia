"use client";

import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export const MultiLineChart = () => {
  // 1. NUESTRA NUEVA ESTRUCTURA DE DATOS
  // En Recharts, combinamos los puntos en un solo objeto por cada posición del eje X.
  // Le agregué un "label" simulado (ej. tiempo o días) porque en web es vital para el XAxis.
  const chartData = [
    { label: 'Lun', temp: 20, hum: 60 },
    { label: 'Mar', temp: 22, hum: 65 },
    { label: 'Mié', temp: 28, hum: 55 },
    { label: 'Jue', temp: 25, hum: 58 },
    { label: 'Vie', temp: 21, hum: 62 },
  ];

  // 2. TOOLTIP PERSONALIZADO (El Puntero)
  // Recharts nos pasa un arreglo `payload` con los datos de TODAS las líneas activas en ese punto
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length >= 2) {
      // payload[0] será Temperatura (la primera línea que renderizamos)
      // payload[1] será Humedad (la segunda línea)
      return (
        <div className="bg-white border border-(--color-gray-200) p-2 rounded shadow flex gap-2">
          <span className="text-(--color-red-500) font-bold">
            {payload[0].value}°
          </span>
          <span className="text-blue-500 font-bold">
            {payload[1].value}%
          </span>
        </div>
      );
    }
    return null;
  };

  return (
    // Contenedor general
    <div className="w-full">
      
      {/* Contenedor de la gráfica con altura fija (height={180}) */}
      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            {/* Cuadrícula (rules) */}
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            
            {/* Ejes (transparentes) */}
            <XAxis 
              dataKey="label" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10 }}
              dy={10} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 10 }}
            />
            
            {/* Tooltip flotante */}
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: 'lightgray', strokeWidth: 2 }} 
            />
            
            {/* LÍNEA 1: Temperatura (Roja) */}
            <Line 
              type="monotone" // curved: true
              dataKey="temp"  // Conecta con el key "temp" de chartData
              stroke="#EF4444" 
              strokeWidth={3} 
              dot={false}     // hideDataPoints
              activeDot={{ r: 6, fill: '#EF4444', stroke: '#fff', strokeWidth: 2 }}
            />
            
            {/* LÍNEA 2: Humedad (Azul) */}
            <Line 
              type="monotone" // curved: true
              dataKey="hum"   // Conecta con el key "hum" de chartData
              stroke="#3B82F6" 
              strokeWidth={3} 
              dot={false}     // hideDataPoints
              activeDot={{ r: 6, fill: '#3B82F6', stroke: '#fff', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* LEYENDA MANUAL */}
      {/* Cambiamos View por div y agregamos items-center para centrar verticalmente los puntitos */}
      <div className="flex justify-center gap-4 mt-4">
         <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span className="text-xs text-(--color-gray-500)">Humedad</span>
         </div>
         <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-(--color-red-500)" />
            <span className="text-xs text-(--color-gray-500)">Temperatura</span>
         </div>
      </div>

    </div>
  );
};