"use client"; // Necesario en Next.js App Router para usar hooks como useState y useEffect

import React, { useState, useEffect } from 'react';
import { Thermometer, Loader2 } from 'lucide-react';
import { LineChart } from '../Charts/LineChart'; // Asegúrate de que la ruta sea correcta

interface SoilTempCardProps {
  macAddress: string;
  sensorCode?: string;
  rango?: '24h' | '7d' | '30d';
}

export const SoilTemp = ({ 
  macAddress, 
  sensorCode = 'TEMP_TIERRA', 
  rango = '7d' 
}: SoilTempCardProps) => {
  
  // 1. Estados
  const [chartData, setChartData] = useState<{value: number, label: string}[]>([]);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(true);

  // 2. Variables de Color (Usamos las de tu global.css)
  // Recharts necesita el hex o rgb real para algunas cosas (como el color del SVG puro), 
  // pero usaremos el color oficial de tu paleta red-600 para el gráfico
  const chartColor = "#D32F2F"; 

  // 3. Fetch de datos
  useEffect(() => {
    const fetchDatos = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `http://127.0.0.1:3000/api/sensores/${macAddress}/grafica/${sensorCode}?rango=${rango}`
        );
        if (!response.ok) throw new Error('Error en la API');
        
        const json = await response.json();
        const data = json.datos;

        if (data && data.length > 0) {
          setChartData(data);
          // Tomamos el último valor registrado para el encabezado
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error) {
        console.error(`Error cargando gráfica de Temperatura:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  // 4. Estado de Carga
  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-64 flex flex-col justify-center items-center">
        {/* Reemplazamos ActivityIndicator por un ícono de Lucide girando */}
        <Loader2 size={32} className="animate-spin text-(--color-sensor-soiltemp-icon)" />
        <p className="text-(--color-gray-400) mt-3 font-medium text-sm">Cargando temperatura del suelo...</p>
      </div>
    );
  }

  // 5. Estado Vacío (Sin datos en BD)
  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-64 flex flex-col justify-center items-center">
        <Thermometer size={32} className="text-(--color-gray-400)" />
        <p className="text-(--color-gray-400) font-medium text-center mt-3 text-sm">
          Aún no hay mediciones de temperatura.
        </p>
      </div>
    );
  }

  // 6. El Componente Principal
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) overflow-hidden w-full">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          {/* Icono de termómetro usando tus paletas del CSS */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-(--color-sensor-soiltemp-bg) text-(--color-sensor-soiltemp-icon)">
            <Thermometer size={20} />
          </div>
          {/* Título y Estado */}
          <div>
            <h3 className="text-(--color-gray-500) font-medium text-sm">Temperatura del suelo</h3>
            <div className="flex items-center mt-0.5">
              {/* Cambiado de emerald a tu color primary-green */}
              <div className="w-2 h-2 rounded-full bg-(--color-primary-green-500) mr-1.5" />
              <span className="text-(--color-primary-green-700) font-medium text-xs">Óptimo</span>
            </div>
          </div>
        </div>
        
        {/* Valor grande actual con °C */}
        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-(--color-gray-800) tracking-tight">{currentValue}</span>
          <span className="text-lg font-semibold text-(--color-gray-500) ml-1">°C</span>
        </div>
      </div>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <div className="mt-2 -mx-2">
        <LineChart 
          data={chartData} 
          color={chartColor} 
          maxValue={50} // Cambiado a 50 (más realista para grados Celsius en suelo)
          stepValue={10} 
          suffix="°C"   // Corregido: Era "%" en el código original
        />      
      </div>

    </div>
  );
};