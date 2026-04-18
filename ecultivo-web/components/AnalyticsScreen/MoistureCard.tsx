"use client";

import React, { useState, useEffect } from 'react';
import { Droplet, Loader2 } from 'lucide-react';
import { LineChart } from '../Charts/LineChart';

interface MoistureCardProps {   
  macAddress: string;
  sensorCode?: string;
  rango?: '24h' | '7d' | '30d';
}

export const MoistureCard = ({ 
  macAddress, 
  sensorCode = 'HUM_TIERRA', 
  rango = '30d' 
}: MoistureCardProps) => {
  
  const [chartData, setChartData] = useState<{value: number, label: string}[]>([]);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(true);

  // Pasamos la variable CSS directamente en lugar del Hex "#2E7D32"
  const chartColor = "var(--color-sensor-soilhum-icon)";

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
        console.error(`Error cargando gráfica de Humedad:`, error.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  // ESTADO: CARGANDO
  if (isLoading) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Loader2 size={32} className="animate-spin text-sensor-soilhum-icon" />
        <p className="text-content-muted mt-3 font-medium text-sm">Cargando datos del suelo...</p>
      </div>
    );
  }

  // ESTADO: VACÍO
  if (chartData.length === 0) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-64 flex flex-col justify-center items-center transition-colors">
        <Droplet size={32} className="text-content-muted" />
        <p className="text-content-muted font-medium text-center mt-3 text-sm">
          Aún no hay mediciones de humedad.
        </p>
      </div>
    );
  }

  // ESTADO: PRINCIPAL
  return (
    <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle overflow-hidden w-full transition-colors">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center flex-1">
          {/* Icono con clases conectadas a @theme automáticamente */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-sensor-soilhum-bg text-sensor-soilhum-icon">
            <Droplet size={20} />
          </div>
          <div>
            <h3 className="text-content-muted font-medium text-sm">Humedad del suelo</h3>
            <div className="flex items-center mt-0.5">
              {/* Indicador de estado usando tu paleta semántica de éxito */}
              <div className="w-2 h-2 rounded-full bg-success-main mr-1.5" />
              <span className="text-success-main font-medium text-xs">Óptimo</span>
            </div>
          </div>
        </div>
        
        {/* Valor actual */}
        <div className="flex items-baseline text-right">
          <span className="text-3xl font-bold text-content-main tracking-tight">{currentValue}</span>
          <span className="text-lg font-semibold text-content-muted ml-1">%</span>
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