"use client";

import React from 'react';

// Exportamos el tipo para que puedas usarlo en otros archivos
export type TimeRangeOption = 'realtime' | '24h' | '7d' | '30d';

interface TimeRangeSelectorProps {
  currentRange: TimeRangeOption;
  onRangeChange: (range: TimeRangeOption) => void;
}

export const RangoTiempo = ({ currentRange, onRangeChange }: TimeRangeSelectorProps) => {
  const options: TimeRangeOption[] = ['realtime', '24h', '7d', '30d'];

  // Una pequeña función de ayuda para limpiar los ternarios anidados en el JSX
  const getLabel = (item: TimeRangeOption) => {
    if (item === 'realtime') return 'Real Time ⚡';
    if (item === '24h') return 'Last 24h';
    if (item === '7d') return 'Last 7 days';
    return 'Last 30 days';
  };

  return (
    <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-3">

      {/* Lado izquierdo: Textos */}
      <div>
        <h3 className="font-bold text-content-main">Rango de Tiempo</h3>
        <p className="text-xs text-content-muted">Selecciona el periodo</p>
      </div>

      {/* Lado derecho: Contenedor de botones compactos */}
      <div className="flex bg-surface border border-outline-strong rounded-lg p-1 shadow-sm transition-colors">
        {options.map((item) => (
          <button
            key={item}
            onClick={() => onRangeChange(item)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 cursor-pointer ${
              currentRange === item
                ? 'bg-brand-subtle text-brand-strong shadow-sm' // Estado activo con tu paleta semántica
                : 'bg-transparent text-content-muted hover:bg-surface-hover' // Estado inactivo con hover semántico
            }`}
          >
            {getLabel(item)}
          </button>
        ))}
      </div>

    </div>
  );
};