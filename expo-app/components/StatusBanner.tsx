import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface StatusBannerProps {
  status: string;
}

export const StatusBanner = ({ status }: StatusBannerProps) => {
  const isHealthy = status === 'Saludable';

  // Definimos los colores dependiendo del estado
  const iconColor = isHealthy ? '#10B981' : '#EF4444'; // Verde (Emerald) o Rojo
  const bgIconClass = isHealthy ? 'bg-green-50' : 'bg-red-50';
  const textColorClass = isHealthy ? 'text-green-600' : 'text-red-600';

  return (
    // Estructura idéntica a sus hermanos (flex-row items-center)
    <View className="flex-row justify-center items-center">
      
      {/* Caja del ícono (w-10 h-10, bordes redondeados, fondo clarito) */}
      <View className={`w-10 h-10 rounded-xl items-center justify-center mr-3 ${bgIconClass}`}>
        <Feather 
            name={isHealthy ? "check-circle" : "alert-triangle"} 
            size={20} 
            color={iconColor} 
        />
      </View>
      
      {/* Textos (Mismas clases de Tailwind que "Device MAC" y "Registered") */}
      <View>
        <Text className="text-xs text-gray-400 font-medium">Estado</Text>
        
        {/* Usamos el color de texto dinámico para que resalte un poco el estado */}
        <Text className={`text-sm font-semibold ${textColorClass}`}>
            {status}
        </Text>
      </View>

    </View>
  );
};