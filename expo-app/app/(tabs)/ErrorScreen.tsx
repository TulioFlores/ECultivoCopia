import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';

interface ErrorScreenProps {
  onRetry?: () => void; // Función opcional para reintentar
}

export default function ErrorScreen({ onRetry }: ErrorScreenProps) {
  const router = useRouter();

  // Función por defecto si no pasas nada
  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      console.log("Retry pressed (no logic provided)");
      // Aquí podrías recargar la página actual: router.replace(pathname)
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAFB] relative">
      {/* Usamos un gris muy claro (Gray-50) de fondo para diferenciarlo del Home */}

      <View className="flex-1 items-center justify-center px-6">
        
        {/* --- 1. ICONO DE ALERTA (Círculo Naranja) --- */}
        <View className="bg-orange-100 w-24 h-24 rounded-full items-center justify-center mb-6">
           {/* Icono de alerta dentro del círculo suave */}
           <Feather name="alert-circle" size={48} color="#f97316" /> 
           {/* #f97316 es Orange-500 en Tailwind */}
        </View>

        {/* --- 2. TEXTOS --- */}
        <Text className="text-xl font-bold text-gray-800 mb-3 tracking-wide">
            Something went wrong
        </Text>
        
        <Text className="text-gray-500 text-center mb-10 leading-6 px-4 font-medium">
            We couldn't connect to your devices. Please check your internet connection and try again.
        </Text>

        {/* --- 3. BOTONES (Fila) --- */}
        <View className="flex-row gap-4 items-center">
            
            {/* Botón A: Retry (Verde - Primario) */}
            <Pressable
                onPress={handleRetry}
                className="flex-row items-center bg-green-600 px-6 py-3 rounded-full shadow-md shadow-green-200 active:opacity-80 active:scale-95 transition-all"
            >
                <Feather name="refresh-cw" size={18} color="white" />
                <Text className="text-white font-semibold ml-2 text-base">
                    Retry
                </Text>
            </Pressable>

            {/* Botón B: Go Back (Blanco - Secundario) */}
            <Pressable
                onPress={() => router.back()} // Vuelve a la pantalla anterior
                className="flex-row items-center bg-white border border-gray-200 px-6 py-3 rounded-full shadow-sm active:bg-gray-50 active:scale-95 transition-all"
            >
                <Feather name="arrow-left" size={18} color="#4b5563" />
                <Text className="text-gray-600 font-semibold ml-2 text-base">
                    Go back
                </Text>
            </Pressable>

        </View>

        {/* --- 4. TEXTO DE AYUDA (Footer pequeño central) --- */}
        <Text className="text-gray-400 text-xs mt-10 text-center">
            If the problem persists, please contact support
        </Text>

      </View>

      {/* --- FOOTER MARCA (Igual que las otras pantallas) --- */}
      <View className="absolute bottom-12 left-8 flex-row items-center gap-2 opacity-60">
        <Feather name="link" size={18} color="#4b5563" />
        <Text className="text-gray-600 font-semibold text-sm tracking-wide">
            PlantEar
        </Text>
      </View>

    </SafeAreaView>
  );
}