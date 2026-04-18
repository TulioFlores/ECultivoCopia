import React from 'react';
import { View, Text, Platform } from 'react-native';
import { BarChart } from "react-native-gifted-charts";

interface BaseBarChartProps {
  data: { value: number; label: string }[];
  color: string;
  suffix: string; // En este caso será " lux"
}

export const BaseBarChart = ({ 
  data, 
  color, 
  suffix 
}: BaseBarChartProps) => {
  return (
    <View className="w-full">
      <BarChart
        data={data}
        barWidth={18} // Un poco más gruesas para que se vean mejor
        spacing={24}  // Espacio suficiente entre barras para el scroll
        roundedTop
        roundedBottom={false}
        frontColor={color}
        
        // --- SCROLL Y AJUSTE ---
        adjustToWidth={false} // Permite que se desborde para scrollear
        initialSpacing={10}
        isAnimated={true}
        // Mostrar la barrita en web
        showScrollIndicator={Platform.OS === 'web'}
        
        // --- ESTILOS DE LÍNEAS Y EJES ---
        hideRules={false}
        rulesType="dashed"
        rulesColor="#f3f4f6"
        xAxisThickness={0}
        yAxisThickness={0}
        yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
        xAxisLabelTextStyle={{ color: '#9ca3af', fontSize: 10 }}
        noOfSections={4} // Divide el eje Y en 4 partes automáticamente
        height={180}
        
        // --- TOOLTIP AL TOCAR LA BARRA ---
        renderTooltip={(item: any) => (
          <View className="bg-slate-800 px-3 py-1 rounded-lg items-center justify-center -mb-8 shadow-md">
            <Text className="text-white text-xs font-bold">
              {item.value}{suffix}
            </Text>
          </View>
        )}
      />
    </View>
  );
};