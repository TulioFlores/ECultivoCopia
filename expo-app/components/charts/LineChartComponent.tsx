import React from 'react';
import { View, Text, Platform } from 'react-native';
import { LineChart } from "react-native-gifted-charts";
import { LinearGradient, Stop } from 'react-native-svg';

// Definimos qué parámetros necesita esta gráfica para funcionar
interface LineChartComponentProps {
  data: { value: number; label: string }[];
  color: string;
  maxValue: number;
  stepValue: number;
  suffix: string; // Puede ser "%" o "°C"
}

export const LineChartComponent = ({ 
  data, 
  color, 
  maxValue, 
  stepValue, 
  suffix 
}: LineChartComponentProps) => {
  
  // Generamos el ID del degradado automáticamente basado en el color que reciba
  const gradientId = `grad_${color.replace('#', '')}`;

  return (
    // Envolvemos en un View para controlar el layout de la gráfica
    <View className="w-full">
      <LineChart
        data={data}
        areaChart
        curved
        maxValue={maxValue}
        noOfSections={maxValue / stepValue} 
        stepValue={stepValue}
        yAxisLabelSuffix={suffix}
        color={color}
        thickness={3}
        
        // --- SCROLL Y AJUSTE ---
        adjustToWidth={false}
        spacing={45} // Espacio fijo para permitir scroll
        initialSpacing={10}
        isAnimated={true}
        scrollAnimation={true}
        showScrollIndicator={Platform.OS === 'web'}
        // --- DEGRADADO (MAGIA PARA WEB/MÓVIL) ---
        areaGradientId={gradientId}
        areaGradientComponent={() => (
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.2" />
            <Stop offset="1" stopColor="#ffffff" stopOpacity="0.0" />
          </LinearGradient>
        )}
        
        // --- ESTILOS DE LÍNEAS Y EJES ---
        hideDataPoints
        hideRules={false}
        rulesType="dashed"
        rulesColor="#f3f4f6"
        yAxisColor="transparent"
        xAxisColor="transparent"
        yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
        xAxisLabelTextStyle={{ color: '#9ca3af', fontSize: 10 }}
        height={180}
        
        // --- TOOLTIP FLOTANTE (POINTER) ---
        pointerConfig={{
          pointerStripHeight: 160,
          pointerStripColor: 'lightgray',
          pointerStripWidth: 2,
          pointerColor: color,
          radius: 6,
          pointerLabelWidth: 80,
          pointerLabelHeight: 40,
          activatePointersOnLongPress: true,
          autoAdjustPointerLabelPosition: false,
          activatePointersDelay: 150,
          pointerLabelComponent: (items: any) => (
            <View className="bg-slate-800 px-3 py-1 rounded-lg items-center justify-center -ml-4 shadow-md">
               {/* Usamos el sufijo dinámico aquí también */}
               <Text className="text-white text-xs font-bold">
                 {items[0].value}{suffix}
               </Text>
            </View>
          ),
        }}
      />
    </View>
  );
};