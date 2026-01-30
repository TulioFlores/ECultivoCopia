import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// Usamos Feather y MaterialCommunityIcons para tener variedad de plantas
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-[#F0FDF9] relative">
      {/* bg-[#F0FDF9] = Mint Cream, igual que tu Loading Screen */}

      <View className="flex-1 items-center justify-center px-6">
        
        {/* --- 1. GRÁFICO 404 --- */}
        <View className="flex-row items-end justify-center mb-6">
           {/* El número 4 */}
           <Text className="text-[100px] text-green-200 font-serif font-light leading-tight">
             4
           </Text>
           
           {/* El "0" representado por una planta */}
           <View className="mx-1 items-center justify-end h-[110px] pb-4">
              {/* Icono de planta brotando */}
              <MaterialCommunityIcons name="flower-tulip-outline" size={80} color="#22c55e" />
              {/* Pequeña línea de "tierra" debajo de la planta */}
              <View className="w-16 h-1 bg-green-500 rounded-full mt-[-5px]" />
           </View>

           {/* El número 4 */}
           <Text className="text-[100px] text-green-200 font-serif font-light leading-tight">
             4
           </Text>
        </View>

        {/* --- 2. MENSAJES DE TEXTO --- */}
        <Text className="text-xl font-bold text-gray-800 mb-3 tracking-wide">
            Page not found
        </Text>
        
        <Text className="text-gray-500 text-center mb-10 leading-6 max-w-xs font-medium">
            Looks like this plant has wandered off! The page you're looking for doesn't exist or has been moved.
        </Text>

        {/* --- 3. BOTÓN PRINCIPAL --- */}
        <Pressable
            onPress={() => router.replace('/')} // Te devuelve al home
            className="flex-row items-center bg-green-600 px-8 py-3.5 rounded-full shadow-lg shadow-green-300 active:opacity-80 active:scale-95 transition-all"
        >
            <Feather name="home" size={20} color="white" />
            <Text className="text-white font-semibold ml-2 text-base">
                Go back home
            </Text>
        </Pressable>

        {/* --- 4. DECORACIÓN INFERIOR (Los 3 brotes) --- */}
        <View className="flex-row gap-10 mt-16 opacity-40">
             <MaterialCommunityIcons name="sprout" size={24} color="#4ade80" />
             <MaterialCommunityIcons name="sprout" size={24} color="#4ade80" />
             <MaterialCommunityIcons name="sprout" size={24} color="#4ade80" />
        </View>

      </View>

      {/* --- FOOTER (Igual que Loading Screen) --- */}
      <View className="absolute bottom-12 left-8 flex-row items-center gap-2 opacity-60">
        <Feather name="link" size={18} color="#4b5563" />
        <Text className="text-gray-600 font-semibold text-sm tracking-wide">
            PlantEar
        </Text>
      </View>

    </SafeAreaView>
  );
}