import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { LineChartComponent } from '../charts/LineChartComponent' 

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
    <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 overflow-hidden">
      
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
        <LineChartComponent 
          data={chartData} 
          color={color} 
          maxValue={100} 
          stepValue={20} 
          suffix="%" 
        />      
      </View>

    </View>
  );
};