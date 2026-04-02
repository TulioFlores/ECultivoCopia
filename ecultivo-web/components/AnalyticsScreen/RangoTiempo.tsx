"use client";

import React from 'react';

// Exportamos el tipo para que puedas usarlo en otros archivos
export type TimeRangeOption = '24h' | '7d' | '30d';

interface TimeRangeSelectorProps {
  currentRange: TimeRangeOption;
  onRangeChange: (range: TimeRangeOption) => void;
}

export const RangoTiempo = ({ currentRange, onRangeChange }: TimeRangeSelectorProps) => {
  const options: TimeRangeOption[] = ['24h', '7d', '30d'];

  // Una pequeña función de ayuda para limpiar los ternarios anidados en el JSX
  const getLabel = (item: TimeRangeOption) => {
    if (item === '24h') return 'Last 24h';
    if (item === '7d') return 'Last 7 days';
    return 'Last 30 days';
  };

  return (
    // Agregamos `flex` base y ajustamos la alineación responsiva
    <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-3">

      {/* Lado izquierdo: Textos */}
      <div>
        <h3 className="font-bold text-(--color-gray-700)">Rango de Tiempo</h3>
        <p className="text-xs text-(--color-gray-400)">Selecciona el periodo</p>
      </div>

      {/* Lado derecho: Contenedor de botones compactos */}
      <div className="flex bg-white border border-(--color-gray-200) rounded-lg p-1 shadow-sm">
        {options.map((item) => (
          <button
            key={item}
            onClick={() => onRangeChange(item)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 cursor-pointer ${
              currentRange === item
                ? 'bg-(--color-primary-green-50) text-(--color-primary-green-700)' // Estado activo con tu paleta
                : 'bg-transparent text-(--color-gray-500) hover:bg-(--color-gray-50)' // Estado inactivo con hover
            }`}
          >
            {getLabel(item)}
          </button>
        ))}
      </div>

    </div>
  );
};