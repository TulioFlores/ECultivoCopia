import React from 'react';
import { View, Text, Image, ScrollView, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import  {SensorCard} from '../../components/SensorCard'; 
import  {IrrigationPanel} from '../../components/IrrigationPanel'; 
import  {StatusBadge} from '../../components/StatusBadge';
export default function PlantDetail() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="px-4 py-6">
        
        {/* --- Header --- */}
        <View className="flex-row justify-between items-center mb-6">
          <Pressable onPress={() => router.back()} className="flex-row items-center">
            <Feather name="arrow-left" size={24} color="#374151" />
            <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
          </Pressable>
          <View className="flex-row items-center">
             <Feather name="box" size={20} color="#10B981" /> 
             <Text className="text-brand font-bold ml-1">PlantEar</Text>
          </View>
        </View>

        {/* --- Main Info Card --- */}
        <View className="bg-white rounded-2xl p-4 shadow-sm mb-6">
            {/* Imagen Principal */}
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1618375626227-c1d061541416?q=80&w=600&auto=format&fit=crop' }} 
              className="w-full h-48 rounded-xl mb-4"
              resizeMode="cover"
            />
            
            <View className="flex-row justify-between items-start">
                <View>
                    <Text className="text-2xl font-bold text-gray-900">Basil Plant #12</Text>
                    <Text className="text-gray-500 italic mb-2">Ocimum basilicum</Text>
                </View>
                {/* Status Badge Reutilizable */}
                <StatusBadge status="Healthy" />
            </View>

            <View className="h-[1px] bg-gray-100 my-4" />

            <View className="flex-row justify-between">
                <View className="flex-row items-center">
                    <View className="bg-blue-50 p-2 rounded-lg mr-3">
                        <Feather name="wifi" size={16} color="#3B82F6" />
                    </View>
                    <View>
                        <Text className="text-xs text-gray-400">Device MAC</Text>
                        <Text className="text-xs font-medium text-gray-700">A4:CF:12:8D:9E:3B</Text>
                    </View>
                </View>

                <View className="flex-row items-center">
                    <View className="bg-purple-50 p-2 rounded-lg mr-3">
                        <Feather name="calendar" size={16} color="#9333EA" />
                    </View>
                    <View>
                        <Text className="text-xs text-gray-400">Registrada</Text>
                        <Text className="text-xs font-medium text-gray-700">Nov 14, 2024</Text>
                    </View>
                </View>
            </View>
        </View>

        {/* --- Sensor Readings Grid --- */}
        <View className="mb-6">
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-lg font-bold text-gray-800">Lecturas Actuales</Text>
                <Pressable>
                    <Text className="text-brand text-sm font-medium">Ver Historial</Text>
                </Pressable>
            </View>

            <View className="flex-row flex-wrap justify-between bg-white p-4 rounded-2xl shadow-sm">
                <SensorCard icon="droplet" label="Humedad Suelo" value="68%" color="text-blue-500" />
                <SensorCard icon="thermometer" label="Temperatura" value="24°C" color="text-orange-500" />
                <SensorCard icon="sun" label="Luz" value="850 lux" color="text-yellow-500" />
                <SensorCard icon="wind" label="Humedad Aire" value="62%" color="text-teal-500" />
            </View>
        </View>

        {/* --- Irrigation Control (El footer verde) --- */}
        <IrrigationPanel 
            lastIrrigated="Hace 2 días"
            onActivate={() => console.log("Riego activado")}
        />

        {/* Espacio extra al final para scroll cómodo */}
        <View className="h-10" />

      </ScrollView>
    </SafeAreaView>
  );
}