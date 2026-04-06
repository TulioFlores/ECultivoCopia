"use client";

import React from 'react';
import { Droplet, Calendar, Power } from 'lucide-react';

interface IrrigationPanelProps {
  lastIrrigated: string; // Ej: "Hace 2 horas"
  onActivate: () => void; // Función que se ejecuta al presionar
}

export const IrrigationPanel = ({ lastIrrigated, onActivate }: IrrigationPanelProps) => {
  return (
    // Usamos la clase generada automáticamente por Tailwind para tu variable --color-brand-green
    <div className="bg-brand-green rounded-2xl p-6 shadow-lg mt-2 transition-colors">
      
      {/* Encabezado: Icono Gota + Título */}
      <div className="flex items-center mb-4">
        <Droplet size={24} className="text-white" />
        <h3 className="text-white font-bold text-lg ml-3">Control de Riego</h3>
      </div>
      
      {/* Texto informativo: Última fecha */}
      {/* Usamos el verde súper clarito para el texto secundario sobre el fondo oscuro */}
      <p className="text-primary-green-100 flex items-center text-sm mb-6">
        <Calendar size={14} className="mr-1.5" /> Último riego: {lastIrrigated}
      </p>

      {/* Botón de Acción */}
      <button 
        onClick={onActivate}
        className="w-full bg-white rounded-xl py-4 flex items-center justify-center transition-colors hover:bg-gray-50 active:bg-gray-100 cursor-pointer shadow-sm"
      >
        <Power size={20} className="text-primary-green-500" />
        <span className="text-brand-green font-bold ml-2">Activar Riego Ahora</span>
      </button>
      
    </div>
  );
};