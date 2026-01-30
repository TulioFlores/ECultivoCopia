import React from 'react';
import { View, Text, Image, ScrollView, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import  {SensorCard} from '../../components/SensorCard'; 
import  {IrrigationPanel} from '../../components/IrrigationPanel'; 
import  PlantDetailCard from '../../components/PlantDetailCard';
import {StatusBanner} from '../../components/StatusBanner';
import { SENSORS_DATA } from '../../scripts/DatosSensors';
import { Link } from 'expo-router';
export default function PlantDetail() {
  const router = useRouter();

  return (
      <SafeAreaView className="flex-1 bg-gray-50 ">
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
                  <View className="md:h-2/4  h-screen">
                      <View className="flex-col md:flex-row gap-6 items-start md:h-full h-4/6">
                          <View className="w-full md:flex-1 h-full">
                              <PlantDetailCard
                                  name="Basil Plant #12"
                                  species="Ocimum basilicum"
                                  macAddress="A4:CF:12:8E:6F:2D"
                                  registeredDate="Nov 14, 2024"
                                  ImageUrl={require('../../assets/images/8.jpg')}
                              />
                          </View>

                          <View className="w-full md:w-1/4 md:h-full h-auto">
                              <StatusBanner status="Healthy" />
                          </View>

                      </View>
                  </View>
                  {/* --- Sensor Readings Grid --- */}
                  <View className="bg-white p-4 rounded-2xl shadow-sm">
                      <View className="flex-row justify-between items-center mb-4">
                          <Text className="text-lg font-bold text-gray-800">Lecturas Actuales</Text>
                          <Link href="/AnalyticsScreen" className="text-brand text-sm font-medium">
                              Ver Historial
                          </Link>
                      </View>

                      <View className="flex-row  w-full">
                          <View className="flex-row flex-wrap w-full">
                              {SENSORS_DATA.map((sensor) => (
                                  <View key={sensor.id} className="w-1/2 md:w-1/4 p-2">
                                      <SensorCard
                                          icon={sensor.icon}
                                          label={sensor.label}  
                                          value={sensor.value}
                                          color={sensor.color}
                                      />
                                  </View>
                              ))}

                          </View>
                      </View>
                  </View>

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