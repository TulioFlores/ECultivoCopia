import React from 'react';
import { View, Text, Image } from 'react-native';
import { Feather } from '@expo/vector-icons'; // Usamos Feather para los iconos de Wifi/Calendar

interface PlantDetailCardProps {
  name: string;
  species: string;
  macAddress: string;
  registeredDate: string;
  ImageUrl: any;
  status?: 'Healthy' | 'Critical';
}

const PlantDetailCard = ({ 
  name = "Basil Plant #12", 
  species = "Ocimum basilicum", 
  macAddress = "A4:CF:12:8E:6F:2D",
  registeredDate = "Nov 14, 2024",
  ImageUrl
 
}: PlantDetailCardProps) => {

  return (
    <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-full">
      
      {/* 1. Imagen Principal */}
      <View className="md:h-3/5 h-3/6 rounded-2xl overflow-hidden bg-white relative">
        <Image
          source={ImageUrl}
          style={{
            width: 'auto',
            height: '100%',
            resizeMode: 'contain'
          }}
        />
      </View>
        
      
      {/* 2. Título y Especie */}
      <View className="mb-6">
        <View className="flex-row justify-between items-start">
            <View>
                <Text className="text-xl font-bold text-gray-900 mb-1">
                {name}
                </Text>
                
                <View className="flex-row items-center">
                <Feather name="anchor" size={14} color="#10B981" style={{ marginRight: 6 }} /> 
                {/* Nota: Usé 'anchor' como placeholder del ícono de planta, puedes usar MaterialCommunityIcons 'sprout' */}
                <Text className="text-gray-500 italic text-sm">
                    {species}
                </Text>
                </View>
            </View>
        </View>
      </View>

      {/* Separador */}
      <View className="h-[1px] bg-gray-100 w-full mb-5" />

      {/* 3. Información Técnica (Grid) */}
      <View className="flex-col gap-4 md:flex-row md:justify-around ">
        
        {/* Fila MAC Address */}
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center mr-4">
            <Feather name="wifi" size={20} color="#3B82F6" />
          </View>
          <View>
            <Text className="text-xs text-gray-400 font-medium">Device MAC</Text>
            <Text className="text-sm text-gray-700 font-semibold">{macAddress}</Text>
          </View>
        </View>

        {/* Fila Fecha Registro */}
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-purple-50 rounded-xl items-center justify-center mr-4">
            <Feather name="calendar" size={20} color="#9333EA" />
          </View>
          <View>
            <Text className="text-xs text-gray-400 font-medium">Registered</Text>
            <Text className="text-sm text-gray-700 font-semibold">{registeredDate}</Text>
          </View>
        </View>

      </View>
      
    </View>
  );
};

export default PlantDetailCard;