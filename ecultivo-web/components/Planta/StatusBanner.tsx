import React from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface StatusBannerProps {
  status: string;
}

export const StatusBanner = ({ status }: StatusBannerProps) => {
  const isHealthy = status === 'Saludable';

  // Usamos las variables nativas de Tailwind v4 que ya tienes en tu root
  const bgIconClass = isHealthy 
    ? 'bg-(--color-primary-green-100)' 
    : 'bg-(--color-red-100)';
    
  const colorClass = isHealthy 
    ? 'text-(--color-primary-green-600)' 
    : 'text-(--color-red-600)';

  return (
    // Reemplazamos View por div. (Eliminamos justify-center para que se alinee natural)
    <div className="flex items-center">
      
      {/* Caja del ícono (Mantiene las mismas proporciones w-10 h-10) */}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3 ${bgIconClass}`}>
        {isHealthy ? (
          <CheckCircle size={20} className={colorClass} />
        ) : (
          <AlertTriangle size={20} className={colorClass} />
        )}
      </div>
      
      {/* Textos (Reemplazamos Text por p) */}
      <div>
        <p className="text-xs text-(--color-gray-400) font-medium">Estado</p>
        
        {/* Reutilizamos colorClass para que el texto coincida con el ícono */}
        <p className={`text-sm font-semibold ${colorClass}`}>
            {status}
        </p>
      </div>

    </div>
  );
};