import React from 'react';
import { View, Text } from 'react-native';
import { BarChart } from "react-native-gifted-charts";

export const BarChartComponent = ({ data }: { data: any[] }) => {
  return (
    <BarChart
      data={data}
      barWidth={12}
      spacing={14}
      roundedTop
      roundedBottom={false}
      hideRules={false}
      rulesType="dashed"
      rulesColor="#f3f4f6"
      xAxisThickness={0}
      yAxisThickness={0}
      yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
      noOfSections={3}
      height={180}
      
      // El color se define en los datos, o puedes poner frontColor aquí
      frontColor="#fbbf24" // Amber-400
      
      // Tooltip al tocar la barra
      renderTooltip={(item: any) => (
        <View className="bg-yellow-100 px-2 py-1 rounded border border-yellow-200 -mb-10">
          <Text className="text-yellow-700 font-bold text-xs">{item.value} lux</Text>
        </View>
      )}
    />
  );
};