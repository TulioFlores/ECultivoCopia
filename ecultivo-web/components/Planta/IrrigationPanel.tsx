"use client"; // Obligatorio porque recibe la función onActivate (interactividad)

import React from 'react';
import { Droplet, Calendar, Power } from 'lucide-react';

interface IrrigationPanelProps {
  lastIrrigated: string; // Ej: "Hace 2 horas"
  onActivate: () => void; // Función que se ejecuta al presionar
}

export const IrrigationPanel = ({ lastIrrigated, onActivate }: IrrigationPanelProps) => {
  return (
    // Usamos el brand-green oscuro para el fondo del panel
    <div className="bg-(--color-brand-green) rounded-2xl p-6 shadow-lg mt-2">
      
      {/* Encabezado: Icono Gota + Título */}
      <div className="flex items-center mb-4">
        <Droplet size={24} className="text-white" />
        <h3 className="text-white font-bold text-lg ml-3">Control de Riego</h3>
      </div>
      
      {/* Texto informativo: Última fecha */}
      {/* Usamos el verde súper clarito (100) para el texto secundario sobre fondo oscuro */}
      <p className="text-(--color-primary-green-100) flex items-center text-sm mb-6">
        <Calendar size={14} className="mr-1.5" /> Último riego: {lastIrrigated}
      </p>

      {/* Botón de Acción */}
      <button 
        onClick={onActivate}
        // Agregamos w-full para que el botón ocupe todo el ancho y efectos de hover
        className="w-full bg-white rounded-xl py-4 flex items-center justify-center transition-colors hover:bg-(--color-gray-50) active:bg-(--color-gray-100)"
      >
        <Power size={20} className="text-(--color-primary-green-500)" />
        <span className="text-(--color-brand-green) font-bold ml-2">Activar Riego Ahora</span>
      </button>
      
    </div>
  );
};