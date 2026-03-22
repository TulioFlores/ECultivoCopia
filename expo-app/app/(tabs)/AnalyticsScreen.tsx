import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import {MoistureCard} from '../../components/AnalyticsScreen/HumSuelo';
import {SoilTempCard} from '../../components/AnalyticsScreen/TempSuelo';
import {Luminosidad} from '../../components/AnalyticsScreen/Luminosidad';
import {HumAire} from '../../components/AnalyticsScreen/HumAire';
import { RangoTiempo, TimeRangeOption } from '../../components/AnalyticsScreen/RangoTiempo';
import { Pressable } from 'react-native';
export default function AnalyticsScreen() {
    const [globalRange, setGlobalRange] = useState<TimeRangeOption>('30d');
    const router = useRouter();
    const macAddress = '24:0A:C4:00:01:10'; 
    return (
        <View className="flex-1 bg-gray-50">

            {/* HEADER FIJO */}
            <View className="bg-white p-4 border-b border-gray-200 shadow-sm flex-row justify-between items-center z-10">
                <Pressable onPress={() => router.back()} className="flex-row items-center">
                    <Feather name="arrow-left" size={24} color="#374151" />
                    <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
                </Pressable>
                <View>
                    <Text className="text-xl font-bold text-gray-800 text-center">Datos de Sensores</Text>
                    <Text className="text-sm text-gray-500">Monstera Deliciosa</Text>
                </View>
                <View className="flex-row items-center">
                    <View className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2" />
                    <Text className="text-green-600 font-bold text-xs uppercase">Live</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

                {/* SELECCIÓN DE RANGO DE TIEMPO */}
                    <RangoTiempo
                        currentRange={globalRange} 
                        onRangeChange={setGlobalRange}
                    />

                {/* GRID DE TARJETAS (Responsive con Flex-Wrap) */}
                <View className="flex-row flex-wrap -mx-2">

                    {/* 1. HUMEDAD SUELO */}
                    {/* w-full (móvil: 100%), md:w-1/2 (tablet/PC: 50%), px-2 (espacio horizontal), mb-6 (espacio vertical) */}
                    <View className="w-full md:w-1/2 px-2 mb-6">
                        <MoistureCard macAddress={macAddress} rango={globalRange} />
                    </View>

                    {/* 2. TEMP SUELO */}
                    <View className="w-full md:w-1/2 px-2 mb-6">
                        <SoilTempCard macAddress={macAddress} rango={globalRange} />
                    </View>

                    {/* 3. LUZ (Barras) */}
                    <View className="w-full md:w-1/2 px-2 mb-6">
                        <Luminosidad macAddress={macAddress} rango={globalRange} />
                    </View>

                    {/* 4. HUMEDAD AIRE*/}
                    <View className="w-full md:w-1/2 px-2 mb-6">
                        <HumAire macAddress={macAddress} rango={globalRange} />
                    </View>

                </View>

                {/* FOOTER INFO */}
                <View className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex-row gap-3 mt-2">
                    <Feather name="info" size={20} color="#2563EB" />
                    <View className="flex-1">
                        <Text className="text-blue-800 font-bold mb-1">Understanding Your Data</Text>
                        <Text className="text-blue-600 text-xs leading-4">
                            Charts show historical trends to help you optimize plant care. Green zones indicate optimal ranges.
                        </Text>
                    </View>
                </View>

            </ScrollView>
        </View>
    );
}