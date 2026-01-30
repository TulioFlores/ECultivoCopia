import React from 'react';
import { View, Text } from 'react-native';
import { LineChart } from "react-native-gifted-charts";

export const MultiLineChartComponent = () => {
  // Datos simulados
  const line1 = [{value: 20}, {value: 22}, {value: 28}, {value: 25}, {value: 21}];
  const line2 = [{value: 60}, {value: 65}, {value: 55}, {value: 58}, {value: 62}];

  return (
    <View>
      <LineChart
        dataSet={[
            { data: line1, color: '#EF4444', thickness: 3, curved: true }, // Temp (Rojo)
            { data: line2, color: '#3B82F6', thickness: 3, curved: true }  // Hum (Azul)
        ]}
        hideDataPoints
        rulesType="dashed"
        rulesColor="#f3f4f6"
        yAxisColor="transparent"
        xAxisColor="transparent"
        yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
        height={180}
        spacing={45}
        
        // Configuración del puntero para múltiple líneas
        pointerConfig={{
            pointerStripHeight: 160,
            pointerStripColor: 'lightgray',
            pointerStripWidth: 2,
            radius: 6,
            pointerLabelComponent: (items: any) => (
              <View className="bg-white border border-gray-200 p-2 rounded shadow flex-row gap-2 -ml-16">
                 <Text className="text-red-500 font-bold">{items[0].value}°</Text>
                 <Text className="text-blue-500 font-bold">{items[1]?.value}%</Text>
              </View>
            ),
        }}
      />
      {/* Leyenda manual */}
      <View className="flex-row justify-center gap-4 mt-2">
         <View className="flex-row items-center gap-1"><View className="w-2 h-2 rounded-full bg-blue-500"/><Text className="text-xs text-gray-500">Humidity</Text></View>
         <View className="flex-row items-center gap-1"><View className="w-2 h-2 rounded-full bg-red-500"/><Text className="text-xs text-gray-500">Temperature</Text></View>
      </View>
    </View>
  );
};