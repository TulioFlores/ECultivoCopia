"use client";

import React, { useState, useEffect } from 'react';
import { Sun, Loader2 } from 'lucide-react';
import { BaseBarChart } from '../Charts/BaseBarChart';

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

  // 2. Configuración Visual usando variables nativas
  // Pasamos la variable CSS directamente en lugar del Hex "#FBC02D"
  const chartColor = "var(--color-sensor-light-icon)"; 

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
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error: any) {
        console.error(`Error cargando gráfica de Luminosidad:`, error.message);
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
        <Loader2 size={32} className="animate-spin text-sensor-light-icon" />
        <p className="text-content-muted mt-3 font-medium text-sm">Midiendo luz...</p>
      </div>
    );
  }

  // 4. ESTADO: VACÍO
  if (chartData.length === 0) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Sun size={32} className="text-content-muted" />
        <p className="text-content-muted font-medium text-center mt-3 text-sm">
          Aún no hay mediciones de luz.
        </p>
      </div>
    );
  }

  // 5. ESTADO: PRINCIPAL
  return (
    <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle overflow-hidden w-full transition-colors">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          {/* Icono conectado a clases generadas automáticamente por Tailwind v4 */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-sensor-light-bg text-sensor-light-icon">
            <Sun size={20} />
          </div>
          <div>
            <h3 className="text-content-muted font-medium text-sm">Luminosidad</h3>
            <div className="flex items-center mt-0.5">
              {/* Punto de estado adaptativo */}
              <div className="w-2 h-2 rounded-full bg-sensor-light-icon mr-1.5" />
              <span className="text-sensor-light-icon font-medium text-xs">Adecuada</span>
            </div>
          </div>
        </div>
        
        {/* Valor actual */}
        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-content-main tracking-tight">{currentValue}</span>
          <span className="text-sm font-semibold text-content-muted ml-1">lux</span>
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