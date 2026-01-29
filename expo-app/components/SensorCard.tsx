import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';

// Definimos los tipos para que VS Code te ayude con el autocompletado
interface SensorCardProps {
  icon: keyof typeof Feather.glyphMap; // Esto valida que el icono exista
  label: string;
  value: string;
  iconColor?: string; // Código Hex (ej: #3B82F6)
  color: String;
}

export const SensorCard = ({ 
  icon, 
  label, 
  value, 
  iconColor = "#10B981" // Verde por defecto si no pasas nada
}: SensorCardProps) => {
  return (
    <View className="bg-gray-50 rounded-xl p-4 items-center justify-center w-[48%] mb-4">
      {/* Círculo blanco detrás del icono */}
      <View className="mb-2 bg-white p-2 rounded-full shadow-sm">
        <Feather name={icon} size={20} color={iconColor} />
      </View>
      
      {/* Textos */}
      <Text className="text-gray-500 text-xs mb-1">{label}</Text>
      <Text className="text-gray-800 font-bold text-lg">{value}</Text>
    </View>
  );
};