"use client";

import React, { useState, useEffect } from 'react';
import { Cloud, Loader2 } from 'lucide-react';
import { LineChart } from '../Charts/LineChart'; // Asegúrate de que la ruta sea correcta

interface HumAireProps {
  macAddress: string;
  sensorCode?: string;
  rango?: '24h' | '7d' | '30d';
}

export const HumAire = ({ 
  macAddress, 
  sensorCode = 'HUM_AIRE', 
  rango = '30d' // Añadí un valor por defecto para evitar undefined en la petición
}: HumAireProps) => {
  
  const [chartData, setChartData] = useState<{value: number, label: string}[]>([]);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(true);

  // Usamos el color hexadecimal exacto de tu variable --color-sensor-airhum-icon 
  const chartColor = "#0097A7"; 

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
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error) {
        console.error(`Error cargando gráfica de Humedad Ambiental:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  // Estado de Carga
  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-64 flex flex-col justify-center items-center">
        <Loader2 size={32} className="animate-spin text-(--color-sensor-airhum-icon)" />
        <p className="text-(--color-gray-400) mt-3 font-medium text-sm">Cargando datos del ambiente...</p>
      </div>
    );
  }

  // Estado Vacío
  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-64 flex flex-col justify-center items-center">
        <Cloud size={32} className="text-(--color-gray-400)" />
        <p className="text-(--color-gray-400) font-medium text-center mt-3 text-sm">
          Aún no hay mediciones de humedad ambiental.
        </p>
      </div>
    );
  }

  // Componente Principal
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) overflow-hidden w-full">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          {/* Icono de nube con los colores específicos del ambiente */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-(--color-sensor-airhum-bg) text-(--color-sensor-airhum-icon)">
            <Cloud size={20} />
          </div>
          <div>
            <h3 className="text-(--color-gray-500) font-medium text-sm">Humedad del aire</h3>
            <div className="flex items-center mt-0.5">
              {/* Indicador de estado usando tu paleta primary-green */}
              <div className="w-2 h-2 rounded-full bg-(--color-primary-green-500) mr-1.5" />
              <span className="text-(--color-primary-green-700) font-medium text-xs">Óptimo</span>
            </div>
          </div>
        </div>
        
        {/* Valor grande actual */}
        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-(--color-gray-800) tracking-tight">{currentValue}</span>
          <span className="text-lg font-semibold text-(--color-gray-500) ml-1">%</span>
        </div>
      </div>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <div className="mt-2 -mx-2">
        <LineChart
          data={chartData} 
          color={chartColor} 
          maxValue={100} 
          stepValue={20} 
          suffix="%" 
        />
      </div>

    </div>
  );
};