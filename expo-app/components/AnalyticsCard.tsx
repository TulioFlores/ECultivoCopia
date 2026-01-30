import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface AnalyticsCardProps {
  title: string;
  value: string;
  unit: string;
  status: string; // "Optimal", "Good", etc.
  icon: any;
  iconColor: string;
  children: React.ReactNode; // Aquí va el gráfico
}

export const AnalyticsCard = ({ title, value, unit, status, icon, iconColor, children }: AnalyticsCardProps) => {
  return (
    <View className="bg-white rounded-2xl p-4 shadow-sm mb-4 border border-gray-100 w-full">
      
      {/* Header: Icono + Título vs Valor + Estado */}
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-row items-center gap-2">
          <Feather name={icon} size={20} color={iconColor} />
          <Text className="text-gray-700 font-semibold text-base">{title}</Text>
        </View>

        <View className="items-end">
          <View className="flex-row items-baseline">
             <Text className="text-2xl font-bold text-gray-900">{value}</Text>
             <Text className="text-sm text-gray-500 ml-1 font-medium">{unit}</Text>
          </View>
          <View className="bg-green-100 px-2 py-0.5 rounded-full mt-1">
             <Text className="text-green-700 text-[10px] font-bold uppercase">{status}</Text>
          </View>
        </View>
      </View>

      {/* Contenedor del Gráfico */}
      <View className="overflow-visible">
        {children}
      </View>

    </View>
  );
};