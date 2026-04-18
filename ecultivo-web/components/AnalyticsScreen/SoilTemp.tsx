"use client";

import React, { useState, useEffect } from 'react';
import { Thermometer, Loader2 } from 'lucide-react';
import { LineChart } from '../Charts/LineChart';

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

  // 2. Variables de Color Dinámicas
  // Pasamos la variable CSS directamente en lugar de usar el Hex fijo "#D32F2F"
  const chartColor = "var(--color-sensor-soiltemp-icon)"; 

  // 3. Fetch de datos
  useEffect(() => {
    const fetchDatos = async () => {
      setIsLoading(true);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        const response = await fetch(
          `${apiUrl}/api/sensores/${macAddress}/grafica/${sensorCode}?rango=${rango}`,
          { credentials: 'include' }
        );
        
        const json = await response.json();
        
        if (!response.ok) {
          throw new Error(json.message || 'Error en la API');
        }
        
        const data = json.datos;
        if (data && data.length > 0) {
          setChartData(data);
          // Tomamos el último valor registrado para el encabezado
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error: any) {
        console.error(`Error cargando gráfica de Temperatura:`, error.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  // 4. ESTADO: CARGANDO
  if (isLoading) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Loader2 size={32} className="animate-spin text-sensor-soiltemp-icon" />
        <p className="text-content-muted mt-3 font-medium text-sm">Cargando temperatura del suelo...</p>
      </div>
    );
  }

  // 5. ESTADO: VACÍO
  if (chartData.length === 0) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Thermometer size={32} className="text-content-muted" />
        <p className="text-content-muted font-medium text-center mt-3 text-sm">
          Aún no hay mediciones de temperatura.
        </p>
      </div>
    );
  }

  // 6. ESTADO: PRINCIPAL
  return (
    <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle overflow-hidden w-full transition-colors">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          {/* Icono de termómetro conectado a las clases automáticas de Tailwind v4 */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-sensor-soiltemp-bg text-sensor-soiltemp-icon">
            <Thermometer size={20} />
          </div>
          {/* Título y Estado */}
          <div>
            <h3 className="text-content-muted font-medium text-sm">Temperatura del suelo</h3>
            <div className="flex items-center mt-0.5">
              {/* Indicador de estado usando tu paleta de éxito semántica */}
              <div className="w-2 h-2 rounded-full bg-success-main mr-1.5" />
              <span className="text-success-main font-medium text-xs">Óptimo</span>
            </div>
          </div>
        </div>
        
        {/* Valor grande actual con °C */}
        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-content-main tracking-tight">{currentValue}</span>
          <span className="text-lg font-semibold text-content-muted ml-1">°C</span>
        </div>
      </div>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <div className="mt-2 -mx-2">
        <LineChart 
          data={chartData} 
          color={chartColor} 
          maxValue={50} 
          stepValue={10} 
          suffix="°C"  
        />      
      </div>

    </div>
  );
};