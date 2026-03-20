import React from 'react';
import { View, Text, Image, ScrollView, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import  {IrrigationPanel} from '../../components/IrrigationPanel'; 
import  PlantDetailCard from '../../components/PlantDetailCard';
import { SensorReadingsGrid } from '@/components/Planta/SensorsDataGrid';
export default function PlantDetail() {
  const router = useRouter();

  return (
      <SafeAreaView className="flex-1 bg-gray-50">
          <ScrollView className="px-4 py-6 ">
              <View className="w-full px-4 md:max-w-5xl md:mx-auto md:self-center gap-6">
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
                  <View className="">
                      <View className="flex-col md:flex-row gap-6 items-start md:h-full h-4/6">
                          <View className="w-full md:flex-1 h-full">
                              <PlantDetailCard dispositivoId='5520cfe2-86a5-4262-b6bc-b15ff3e37766' usuarioId='bfc534e7-d623-4d3e-aca3-7e7a4a69a456'/>
                          </View>
                      </View>
                  </View>
                    <SensorReadingsGrid 
                        usuarioId="bfc534e7-d623-4d3e-aca3-7e7a4a69a456" 
                        dispositivoId="d99a6591-5c77-4165-a0a6-b9ad8e628967" 
                    />

                  {/* --- Irrigation Control (El footer verde) --- */}
                  <IrrigationPanel
                      lastIrrigated="Hace 2 días"
                      onActivate={() => console.log("Riego activado")}
                  />
              </View>
              {/* Espacio extra al final para scroll cómodo */}
              <View className="h-10" />

          </ScrollView>
      </SafeAreaView>
  );
}