import React from 'react';

interface SensorCardProps {
  Icon: React.ElementType ; // Recibe el componente del ícono de Lucide
  label: string;
  value: string;
  colorClass: string;
  bgClass: string;
}

export const SensorCard = ({ Icon, label, value, colorClass, bgClass }: SensorCardProps) => {
  return (
    <div className="p-4 rounded-xl border border-(--color-gray-100) flex items-center space-x-4 bg-white hover:shadow-md transition-shadow">
      
      {/* Contenedor del ícono con sus colores específicos */}
      <div className={`p-3 rounded-lg ${bgClass} ${colorClass}`}>
        <Icon size={24} />
      </div>

      {/* Textos */}
      <div>
        <p className="text-xs text-(--color-gray-500) font-medium mb-1">{label}</p>
        <p className="text-lg font-bold text-(--color-gray-900)">{value}</p>
      </div>
      
    </div>
  );
};