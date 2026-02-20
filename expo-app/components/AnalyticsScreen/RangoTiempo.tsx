import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

// Exportamos el tipo para que puedas usarlo en otros archivos si lo necesitas
export type TimeRangeOption = '24h' | '7d' | '30d';

interface TimeRangeSelectorProps {
  currentRange: TimeRangeOption;
  onRangeChange: (range: TimeRangeOption) => void;
}

export const RangoTiempo = ({ currentRange, onRangeChange }: TimeRangeSelectorProps) => {
  const options: TimeRangeOption[] = ['24h', '7d', '30d'];

  return (
      <View className="w-full md:flex-row justify-between items-center mb-6 flex-col gap-3">

          {/* Lado izquierdo: Textos */}
          <View>
              <Text className="font-bold text-gray-700">Rango de Tiempo</Text>
              <Text className="text-xs text-gray-400">Selecciona el periodo</Text>
          </View>

          {/* Lado derecho: Contenedor de botones compactos */}
          <View className="flex-row bg-white border border-gray-200 rounded-lg p-1 shadow-sm">
              {options.map((item) => (
                  <TouchableOpacity
                      key={item}
                      onPress={() => onRangeChange(item)}
                      // 👇 Regresamos al px-3 y py-1.5 para que tengan su tamaño ajustado al texto
                      className={`px-3 py-1.5 rounded-md ${currentRange === item ? 'bg-emerald-50' : 'bg-transparent'
                          }`}
                  >
                      <Text
                          className={`text-xs font-semibold ${currentRange === item ? 'text-emerald-700' : 'text-gray-500'
                              }`}
                      >
                          {item === '7d' ? 'Last 7 days' : item === '24h' ? 'Last 24h' : 'Last 30 days'}
                      </Text>
                  </TouchableOpacity>
              ))}
          </View>

      </View>
  );
};