import React from 'react';

interface SensorCardProps {
  Icon: React.ElementType; // Recibe el componente del ícono de Lucide
  label: string;
  value: string;
  colorClass: string;
  bgClass: string;
}

export const SensorCard = ({ Icon, label, value, colorClass, bgClass }: SensorCardProps) => {
  return (
    // Reemplazamos bg-white y bordes fijos por tus variables de surface y outline
    <div className="p-4 rounded-xl border border-outline-subtle flex items-center space-x-4 bg-surface hover:shadow-md transition-all duration-200">
      
      {/* Contenedor del ícono con sus colores específicos */}
      {/* bgClass y colorClass recibirán valores como "bg-sensor-rain-bg text-sensor-rain-icon" desde el padre */}
      <div className={`p-3 rounded-lg flex items-center justify-center ${bgClass} ${colorClass}`}>
        <Icon size={24} />
      </div>

      {/* Textos adaptables al tema */}
      <div>
        <p className="text-xs text-content-muted font-medium mb-1">{label}</p>
        <p className="text-lg font-bold text-content-main">{value}</p>
      </div>
      
    </div>
  );
};