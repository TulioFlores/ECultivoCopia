import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface IrrigationPanelProps {
  lastIrrigated: string; // Ej: "Hace 2 horas"
  onActivate: () => void; // Función que se ejecuta al presionar
}

export const IrrigationPanel = ({ lastIrrigated, onActivate }: IrrigationPanelProps) => {
  return (
    <View className="bg-brand rounded-2xl p-6 shadow-lg mt-2">
      
      {/* Encabezado: Icono Gota + Título */}
      <View className="flex-row items-center mb-4">
        <Feather name="droplet" size={24} color="white" />
        <Text className="text-white font-bold text-lg ml-3">Control de Riego</Text>
      </View>
      
      {/* Texto informativo: Última fecha */}
      <Text className="text-brand-light text-sm mb-6">
        <Feather name="calendar" size={12} /> Último riego: {lastIrrigated}
      </Text>

      {/* Botón de Acción */}
      <Pressable 
        onPress={onActivate}
        className="bg-white rounded-xl py-4 items-center flex-row justify-center active:bg-gray-100"
      >
        <Feather name="power" size={20} color="#10B981" />
        <Text className="text-brand font-bold ml-2">Activar Riego Ahora</Text>
      </Pressable>
      
    </View>
  );
};