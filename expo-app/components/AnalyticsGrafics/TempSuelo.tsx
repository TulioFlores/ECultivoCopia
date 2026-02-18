import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { LineChart } from "react-native-gifted-charts";
import { LinearGradient, Stop } from 'react-native-svg';
// Si usas expo-icons o react-native-vector-icons, ajusta esta importación
import { Feather } from '@expo/vector-icons'; 

interface SoilTempCardProps {
  macAddress: string;
  sensorCode?: string;
  rango?: '24h' | '7d' | '30d';
}

export const SoilTempCard = ({ 
  macAddress, 
  sensorCode = 'TEMP_TIERRA', // <-- Actualizado al código de tu sensor
  rango = '7d' 
}: SoilTempCardProps) => {
  
  // 1. Estados
  const [chartData, setChartData] = useState<{value: number, label: string}[]>([]);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(true);

  // 2. Configuración Visual (Naranja para Temperatura)
  const color = "#F54927"; 
  const gradientId = `grad_temp_${color.replace('#', '')}`;

  // 3. Fetch de datos
  useEffect(() => {
    const fetchDatos = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `http://127.0.0.1:3000/api/sensores/${macAddress}/grafica/${sensorCode}?rango=${rango}`
        );
        if (!response.ok) throw new Error('Error en la API');
        
        const json = await response.json();
        const data = json.datos;

        if (data && data.length > 0) {
          setChartData(data);
          // Tomamos el último valor registrado para el encabezado
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error) {
        console.error(`Error cargando gráfica de Temperatura:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  // 4. Estado de Carga
  if (isLoading) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-64 justify-center items-center">
        <ActivityIndicator size="large" color={color} />
        <Text className="text-gray-400 mt-3 font-medium">Cargando temperatura del suelo...</Text>
      </View>
    );
  }

  // 5. Estado Vacío (Sin datos en BD)
  if (chartData.length === 0) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-64 justify-center items-center">
        <Feather name="thermometer" size={32} color="#9ca3af" />
        <Text className="text-gray-400 font-medium text-center mt-3">
          Aún no hay mediciones de temperatura.
        </Text>
      </View>
    );
  }

  // 6. El Componente Principal
  return (
    <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center flex-1">
          {/* Icono de termómetro con fondo naranja claro */}
          <View className="w-10 h-10 rounded-full items-center justify-center mr-3" style={{ backgroundColor: `${color}15` }}>
            <Feather name="thermometer" size={20} color={color} />
          </View>
          {/* Título y Estado */}
          <View>
            <Text className="text-gray-500 font-medium text-sm">Temperatura del suelo</Text>
            <View className="flex-row items-center mt-0.5">
              <View className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
              <Text className="text-emerald-600 font-medium text-xs">Óptimo</Text>
            </View>
          </View>
        </View>
        
        {/* Valor grande actual con °C */}
        <View className="items-end">
          <View className="flex-row items-baseline">
            <Text className="text-3xl font-bold text-gray-800 tracking-tight">{currentValue}</Text>
            <Text className="text-lg font-semibold text-gray-500 ml-1">°C</Text>
          </View>
        </View>
      </View>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <View className="mt-2 -mx-2">
        <LineChart
          data={chartData}
          areaChart
          curved
          maxValue={50} // Ajustado a 50 grados máximo
          noOfSections={5} // Para dividir el eje Y en 0, 10, 20, 30, 40, 50
          stepValue={10} 
          yAxisLabelSuffix="°C"
          color={color}
          thickness={3}
          
          areaGradientId={gradientId}
          areaGradientComponent={() => (
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity="0.2" />
              <Stop offset="1" stopColor="#ffffff" stopOpacity="0.0" />
            </LinearGradient>
          )}
          
          hideDataPoints
          hideRules={false}
          rulesType="dashed"
          rulesColor="#f3f4f6"
          yAxisColor="transparent"
          xAxisColor="transparent"
          yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
          xAxisLabelTextStyle={{ color: '#9ca3af', fontSize: 10 }}
          height={180}
          spacing={40}
          initialSpacing={10}
          
          // Interacción táctil
          pointerConfig={{
            pointerStripHeight: 160,
            pointerStripColor: 'lightgray',
            pointerStripWidth: 2,
            pointerColor: color,
            radius: 6,
            pointerLabelWidth: 80,
            pointerLabelHeight: 40,
            activatePointersOnLongPress: false,
            autoAdjustPointerLabelPosition: false,
            pointerLabelComponent: (items: any) => (
              <View className="bg-slate-800 px-3 py-1 rounded-lg items-center justify-center -ml-4 shadow-md">
                 {/* Aquí también cambiamos el sufijo al presionar a °C */}
                 <Text className="text-white text-xs font-bold">{items[0].value}°C</Text>
              </View>
            ),
          }}
        />
      </View>

    </View>
  );
};