"use client";

import React, { useState, useEffect } from 'react';
import { Sun, Loader2 } from 'lucide-react';
import { BaseBarChart } from '../Charts/BaseBarChart'; // Asegúrate de que la ruta coincida con tu archivo

interface LuminosidadProps {
  macAddress: string;
  sensorCode?: string;
  rango?: '24h' | '7d' | '30d';
}

export const Luminosidad = ({ 
  macAddress, 
  sensorCode = 'LUZ', 
  rango = '30d' 
}: LuminosidadProps) => {
  
  // 1. Estados
  const [chartData, setChartData] = useState<{value: number, label: string}[]>([]);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(true);

  // 2. Configuración Visual (Usamos el amarillo exacto de tu CSS global)
  const chartColor = "#FBC02D"; 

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
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error) {
        console.error(`Error cargando gráfica de Luminosidad:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  // 4. Estados de Carga y Vacío
  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-64 flex flex-col justify-center items-center">
        <Loader2 size={32} className="animate-spin text-(--color-sensor-light-icon)" />
        <p className="text-(--color-gray-400) mt-3 font-medium text-sm">Midiendo luz...</p>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-64 flex flex-col justify-center items-center">
        <Sun size={32} className="text-(--color-gray-400)" />
        <p className="text-(--color-gray-400) font-medium text-center mt-3 text-sm">
          Aún no hay mediciones de luz.
        </p>
      </div>
    );
  }

  // 5. Renderizado Principal
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) overflow-hidden w-full">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          {/* Icono del Sol conectado a tu paleta CSS */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-(--color-sensor-light-bg) text-(--color-sensor-light-icon)">
            <Sun size={20} />
          </div>
          <div>
            <h3 className="text-(--color-gray-500) font-medium text-sm">Luminosidad</h3>
            <div className="flex items-center mt-0.5">
              {/* Punto de estado */}
              <div className="w-2 h-2 rounded-full bg-(--color-sensor-light-icon) mr-1.5" />
              <span className="text-(--color-sensor-light-icon) font-medium text-xs">Adecuada</span>
            </div>
          </div>
        </div>
        
        {/* Valor actual */}
        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-(--color-gray-800) tracking-tight">{currentValue}</span>
          <span className="text-sm font-semibold text-(--color-gray-400) ml-1">lux</span>
        </div>
      </div>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <div className="mt-2 -mx-2">
        <BaseBarChart 
          data={chartData} 
          color={chartColor} 
          suffix=" lux" 
        />
      </div>

    </div>
  );
};