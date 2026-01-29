import React from 'react';
import { View, Text } from 'react-native';

interface StatusBadgeProps {
  status: string; // Ej: 'Healthy', 'Critical', 'Needs Attention'
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  // Lógica simple: Si es "Healthy" usa verde, si no, usa rojo (Critical).
  // Nota: Si quieres usar el amarillo ('Needs Attention'), puedes agregar un 'else if' aquí.
  const isHealthy = status === 'Healthy';

  return (
    <View 
      className={`flex-row items-center px-3 py-1 rounded-full self-start ${
        isHealthy ? 'bg-status-healthy-bg' : 'bg-status-critical-bg'
      }`}
    >
      {/* El puntito (Dot) indicador */}
      <View 
        className={`w-2 h-2 rounded-full mr-2 ${
          isHealthy ? 'bg-status-healthy-text' : 'bg-status-critical-text'
        }`} 
      />
      
      {/* El Texto del estado */}
      <Text 
        className={`text-xs font-bold ${
          isHealthy ? 'text-status-healthy-text' : 'text-status-critical-text'
        }`}
      >
        {status}
      </Text>
    </View>
  );
};