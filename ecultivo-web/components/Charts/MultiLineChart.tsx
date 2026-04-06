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
  // 1. ESTRUCTURA DE DATOS
  const chartData = [
    { label: 'Lun', temp: 20, hum: 60 },
    { label: 'Mar', temp: 22, hum: 65 },
    { label: 'Mié', temp: 28, hum: 55 },
    { label: 'Jue', temp: 25, hum: 58 },
    { label: 'Vie', temp: 21, hum: 62 },
  ];

  // 2. EXTRACCIÓN DE VARIABLES CSS PARA RECHARTS
  // Recharts necesita el string de la variable CSS para renderizar el SVG correctamente
  const colorTemp = "var(--color-sensor-soiltemp-icon)"; // Usamos tu rojo de sensor
  const colorHum = "var(--color-sensor-rain-icon)"; // Usamos tu azul de lluvia
  const colorGrid = "var(--theme-outline-subtle)";
  const colorText = "var(--theme-text-muted)";
  const colorSurface = "var(--theme-surface)"; // Para el borde del punto activo

  // 3. TOOLTIP PERSONALIZADO
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length >= 2) {
      return (
        <div className="bg-surface border border-outline-strong p-2 rounded shadow-sm flex gap-2 transition-colors">
          <span className="font-bold text-sensor-soiltemp-icon">
            {payload[0].value}°
          </span>
          <span className="font-bold text-sensor-rain-icon">
            {payload[1].value}%
          </span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full">
      
      {/* Contenedor de la gráfica con altura fija */}
      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            {/* Cuadrícula adaptada a tu paleta */}
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colorGrid} />
            
            {/* Ejes adaptados a tu texto muted */}
            <XAxis 
              dataKey="label" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: colorText, fontSize: 10 }}
              dy={10} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: colorText, fontSize: 10 }}
            />
            
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: colorGrid, strokeWidth: 2 }} 
            />
            
            {/* LÍNEA 1: Temperatura (Roja) */}
            <Line 
              type="monotone"
              dataKey="temp" 
              stroke={colorTemp} 
              strokeWidth={3} 
              dot={false}
              activeDot={{ r: 6, fill: colorTemp, stroke: colorSurface, strokeWidth: 2 }}
            />
            
            {/* LÍNEA 2: Humedad (Azul) */}
            <Line 
              type="monotone"
              dataKey="hum" 
              stroke={colorHum} 
              strokeWidth={3} 
              dot={false}
              activeDot={{ r: 6, fill: colorHum, stroke: colorSurface, strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* LEYENDA MANUAL SEMÁNTICA */}
      <div className="flex justify-center gap-4 mt-4">
         <div className="flex items-center gap-1.5">
            {/* Usamos tu azul de sensor de lluvia para la humedad */}
            <div className="w-2.5 h-2.5 rounded-full bg-sensor-rain-icon" />
            <span className="text-xs text-content-muted">Humedad</span>
         </div>
         <div className="flex items-center gap-1.5">
            {/* Usamos tu rojo de sensor de temperatura para la temperatura */}
            <div className="w-2.5 h-2.5 rounded-full bg-sensor-soiltemp-icon" />
            <span className="text-xs text-content-muted">Temperatura</span>
         </div>
      </div>

    </div>
  );
};