import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons'; 
import { LineChartComponent } from '../charts/LineChartComponent' 

interface MoistureCardProps {   
  macAddress: string;
  sensorCode?: string;
  rango?: '24h' | '7d' | '30d';
}

export const MoistureCard = ({ 
  macAddress, 
  sensorCode = 'HUM_TIERRA', 
  rango = '30d' 
}: MoistureCardProps) => {
  
  const [chartData, setChartData] = useState<{value: number, label: string}[]>([]);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(true);

  const color = "#0ea5e9";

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
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error) {
        console.error(`Error cargando gráfica de Humedad:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  if (isLoading) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-64 justify-center items-center">
        <ActivityIndicator size="large" color={color} />
        <Text className="text-gray-400 mt-3 font-medium">Cargando datos del suelo...</Text>
      </View>
    );
  }

  if (chartData.length === 0) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-64 justify-center items-center">
        <Feather name="droplet" size={32} color="#9ca3af" />
        <Text className="text-gray-400 font-medium text-center mt-3">
          Aún no hay mediciones de humedad.
        </Text>
      </View>
    );
  }

  return (
    // 👇 NOTA: Agregamos "overflow-hidden" aquí para que el scroll de la gráfica 
    // no se salga de las esquinas redondeadas (rounded-3xl) de la tarjeta
    <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 overflow-hidden">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 rounded-full items-center justify-center mr-3" style={{ backgroundColor: `${color}15` }}>
            <Feather name="droplet" size={20} color={color} />
          </View>
          <View>
            <Text className="text-gray-500 font-medium text-sm">Humedad del suelo</Text>
            <View className="flex-row items-center mt-0.5">
              <View className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
              <Text className="text-emerald-600 font-medium text-xs">Óptimo</Text>
            </View>
          </View>
        </View>
        
        <View className="items-end">
          <View className="flex-row items-baseline">
            <Text className="text-3xl font-bold text-gray-800 tracking-tight">{currentValue}</Text>
            <Text className="text-lg font-semibold text-gray-500 ml-1">%</Text>
          </View>
        </View>
      </View>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <View className="mt-2 -mx-2">
        {/* 👇 AQUÍ LLAMAMOS A NUESTRO NUEVO COMPONENTE REUTILIZABLE */}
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