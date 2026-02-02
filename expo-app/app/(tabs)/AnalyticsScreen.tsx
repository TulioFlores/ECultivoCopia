import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { AnalyticsCard } from '../../components/AnalyticsCard';
import { AreaChartComponent } from '../../components/charts/LineChartComponent';
import { BarChartComponent } from '../../components/charts/BarChartComponent';
import { MultiLineChartComponent } from '../../components/charts/MultiLineChart';
import { Pressable } from 'react-native';
export default function AnalyticsScreen() {
    const [range, setRange] = useState('7d');
    const router = useRouter();
    // Datos Dummy
    const moistureData = [{ value: 50 }, { value: 55 }, { value: 55 }, { value: 45 }, { value: 40 }, { value: 50 }, { value: 55 }];
    const conductivityData = [{ value: 200 }, { value: 240 }, { value: 230 }, { value: 190 }, { value: 210 }, { value: 280 }, { value: 250 }];
    const lightData = [{ value: 800 }, { value: 1200 }, { value: 1100 }, { value: 900 }, { value: 1600 }, { value: 1300 }, { value: 1000 }];

    return (
        <View className="flex-1 bg-gray-50">

            {/* HEADER FIJO */}
            <View className="bg-white p-4 pt-12 border-b border-gray-200 shadow-sm flex-row justify-between items-center z-10">
                <Pressable onPress={() => router.back()} className="flex-row items-center">
                    <Feather name="arrow-left" size={24} color="#374151" />
                    <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
                </Pressable>
                <View>
                    <Text className="text-xl font-bold text-gray-800">Sensor Analytics</Text>
                    <Text className="text-sm text-gray-500">Monstera Deliciosa</Text>
                </View>
                <View className="flex-row items-center">
                    <View className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2" />
                    <Text className="text-green-600 font-bold text-xs uppercase">Live</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

                {/* SELECCIÓN DE RANGO DE TIEMPO */}
                <View className="flex-row justify-between items-center mb-6">
                    <View>
                        <Text className="font-bold text-gray-700">Time Range</Text>
                        <Text className="text-xs text-gray-400">Select period to analyze</Text>
                    </View>
                    <View className="flex-row bg-white border border-gray-200 rounded-lg p-1">
                        {['24h', '7d', '30d'].map((item) => (
                            <TouchableOpacity
                                key={item}
                                onPress={() => setRange(item)}
                                className={`px-3 py-1.5 rounded-md ${range === item ? 'bg-green-50' : 'bg-transparent'}`}
                            >
                                <Text className={`text-xs font-semibold ${range === item ? 'text-green-700' : 'text-gray-500'}`}>
                                    {item === '7d' ? 'Last 7 days' : item === '24h' ? 'Last 24h' : 'Last 30 days'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* GRID DE TARJETAS (Responsive con Flex-Wrap) */}
                <View className="flex-row flex-wrap -mx-2">

                    {/* 1. HUMEDAD SUELO */}
                    <View className="w-full lg:w-1/2 px-2">
                        <AnalyticsCard title="Soil Moisture" value="43.3" unit="%" status="Optimal" icon="droplet" iconColor="#0ea5e9">
                            <AreaChartComponent data={moistureData} color="#10B981" />
                        </AnalyticsCard>
                    </View>

                    {/* 2. TEMP & HUMEDAD (Gráfico Doble) */}
                    <View className="w-full lg:w-1/2 px-2">
                        <AnalyticsCard title="Temp & Humidity" value="21.9" unit="°C" status="Optimal" icon="thermometer" iconColor="#EF4444">
                            <MultiLineChartComponent />
                        </AnalyticsCard>
                    </View>

                    {/* 3. LUZ (Barras) */}
                    <View className="w-full lg:w-1/2 px-2">
                        <AnalyticsCard title="Light Intensity" value="1306" unit="lux" status="Good" icon="sun" iconColor="#EAB308">
                            <BarChartComponent data={lightData} />
                        </AnalyticsCard>
                    </View>

                    {/* 4. CONDUCTIVIDAD (Area Violeta) */}
                    <View className="w-full lg:w-1/2 px-2">
                        <AnalyticsCard title="Soil Conductivity" value="272.9" unit="µS/cm" status="Optimal" icon="zap" iconColor="#A855F7">
                            <AreaChartComponent data={conductivityData} color="#A855F7" />
                        </AnalyticsCard>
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