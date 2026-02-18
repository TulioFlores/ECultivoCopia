import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons'; 
import { BaseBarChart } from '../charts/BarChartComponent'; // 👇 Tu nueva gráfica separada

interface LuminosidadProps {
  macAddress: string;
  sensorCode?: string;
  rango?: '24h' | '7d' | '30d';
}

export const Luminosidad = ({ 
  macAddress, 
  sensorCode = 'LUZ', // Asegúrate de que este sea el código de tu BD
  rango = '30d' 
}: LuminosidadProps) => {
  
  // 1. Estados
  const [chartData, setChartData] = useState<{value: number, label: string}[]>([]);
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [isLoading, setIsLoading] = useState(true);

  // 2. Configuración Visual (Amarillo para el sol)
  const color = "#eab308"; // Amber-500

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
          setCurrentValue(data[data.length - 1].value.toString());
        }
      } catch (error) {
        console.error(`Error cargando gráfica de Luminosidad:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    if (macAddress) fetchDatos();
  }, [macAddress, sensorCode, rango]);

  // 4. Estados de Carga y Vacío
  if (isLoading) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-64 justify-center items-center">
        <ActivityIndicator size="large" color={color} />
        <Text className="text-gray-400 mt-3 font-medium">Midiendo luz...</Text>
      </View>
    );
  }

  if (chartData.length === 0) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-64 justify-center items-center">
        <Feather name="sun" size={32} color="#9ca3af" />
        <Text className="text-gray-400 font-medium text-center mt-3">
          Aún no hay mediciones de luz.
        </Text>
      </View>
    );
  }

  // 5. Renderizado Principal
  return (
    // overflow-hidden es clave para que el scroll no se salga de los bordes curvos
    <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 overflow-hidden">
      
      {/* --- ENCABEZADO DE LA TARJETA --- */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center flex-1">
          {/* Icono del Sol */}
          <View className="w-10 h-10 rounded-full items-center justify-center mr-3" style={{ backgroundColor: `${color}15` }}>
            <Feather name="sun" size={20} color={color} />
          </View>
          <View>
            <Text className="text-gray-500 font-medium text-sm">Luminosidad</Text>
            <View className="flex-row items-center mt-0.5">
              <View className="w-2 h-2 rounded-full bg-yellow-400 mr-1.5" />
              <Text className="text-yellow-600 font-medium text-xs">Adecuada</Text>
            </View>
          </View>
        </View>
        
        <View className="items-end">
          <View className="flex-row items-baseline">
            <Text className="text-3xl font-bold text-gray-800 tracking-tight">{currentValue}</Text>
            <Text className="text-sm font-semibold text-gray-400 ml-1">lux</Text>
          </View>
        </View>
      </View>

      {/* --- EL ÁREA DE LA GRÁFICA --- */}
      <View className="mt-2 -mx-2">
        <BaseBarChart 
          data={chartData} 
          color={color} 
          suffix=" lux" 
        />
      </View>

    </View>
  );
};