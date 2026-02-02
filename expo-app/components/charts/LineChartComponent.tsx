import React from 'react';
import { View, Text } from 'react-native';
import { LineChart } from "react-native-gifted-charts";

export const AreaChartComponent = ({ data, color }: { data: any[], color: string }) => {
  return (
    <LineChart
      data={data}
      areaChart
      curved
      maxValue={300}
      noOfSections={20}
      stepValue={20}
      yAxisLabelSuffix="%"
      color={color}
      startFillColor={color}
      endFillColor="#ffffff"
      startOpacity={0.2}
      endOpacity={0.0}
      thickness={3}
      hideDataPoints
      hideRules={false}
      rulesType="dashed"
      rulesColor="#f3f4f6"
      yAxisColor="transparent"
      xAxisColor="transparent"
      yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
      xAxisLabelTextStyle={{ color: '#9ca3af', fontSize: 10 }}
      height={180}
      spacing={40} // Espacio entre puntos
      initialSpacing={10}
      
      // INTERACCIÓN TÁCTIL (Crosshair)
      pointerConfig={{
        pointerStripHeight: 160,
        pointerStripColor: 'lightgray',
        pointerStripWidth: 2,
        pointerColor: color,
        radius: 6,
        pointerLabelWidth: 100,
        pointerLabelHeight: 90,
        shiftPointerLabelY: 30, 
        shiftPointerLabelX: 30,
        activatePointersOnLongPress: false,
        autoAdjustPointerLabelPosition: false,
        pointerLabelComponent: (items: any) => (
          <View className="bg-slate-800 p-2 rounded-lg items-center justify-center -ml-4 shadow-md" >
             <Text className="text-white text-xs font-bold">{items[0].value}</Text>
          </View>
        ),
      }}
    />
  );
};