import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface StatusBannerProps {
  status: string; // Ej: 'Healthy'
}

export const StatusBanner = ({ status }: StatusBannerProps) => {
  const isHealthy = status === 'Healthy';

  return (
    // CONTENEDOR ANCHO: w-full, fondo verde sólido, bordes redondeados
    <View className={`w-full md:h-full min-h-36 md:min-h-96 flex-row items-center justify-between p-4 rounded-xl mb-4 flex md:flex-wrap ${
      isHealthy ? 'bg-[#10B981]' : 'bg-red-500'
    }`}>
      
      {/* Lado Izquierdo: Icono y Texto */}
      <View className="flex-row items-center">
        {/* Círculo translúcido para el icono */}
        <View className="bg-white/20 p-2 rounded-full mr-3">
            <Feather 
                name={isHealthy ? "check-circle" : "alert-triangle"} 
                size={24} 
                color="white" 
            />
        </View>
        
        <View className=''>
            <Text className="text-white text-xs opacity-90 uppercase tracking-wider">
                Estado de la Planta
            </Text>
            <Text className="text-white font-bold text-xl">
                {status}
            </Text>
        </View>
      </View>

      {/* Lado Derecho: Indicador visual (Opcional, ej: un pulso o icono pequeño) */}
      <View className="bg-white/20 px-3 py-1 rounded-lg">
         <Text className="text-white text-xs font-bold">ACTIVO</Text>
      </View>

    </View>
  );
};