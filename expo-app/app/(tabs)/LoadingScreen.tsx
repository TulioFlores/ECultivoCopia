import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

export default function LoadingScreen() {
  // Animación para los puntos (simple pulse effect)
  const dot1 = useRef(new Animated.Value(1)).current;
  const dot2 = useRef(new Animated.Value(1)).current;
  const dot3 = useRef(new Animated.Value(1)).current;
    useEffect(() => {
        // Definimos la animación de un solo punto: Crecer (1.4) -> Volver (1)
        const pulse = (anim: Animated.Value) => {
        return Animated.sequence([
            Animated.timing(anim, {
            toValue: 1.5, // Crece un 50%
            duration: 400,
            useNativeDriver: true,
            }),
            Animated.timing(anim, {
            toValue: 1, // Vuelve al tamaño original
            duration: 400,
            useNativeDriver: true,
            }),
        ]);
        };

        // 2. Ejecutamos el loop
        Animated.loop(
        // Animated.stagger hace que las animaciones arranquen con retraso una tras otra
        Animated.stagger(150, [
            pulse(dot1),
            pulse(dot2),
            pulse(dot3),
        ])
        ).start();
    }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#F0FDF9] relative"> 
      {/* bg-[#F0FDF9] es un mint muy suave (Mint-50 en Tailwind aprox) */}

      {/* --- CONTENIDO CENTRAL --- */}
      <View className="flex-1 items-center justify-center">
        
        {/* 1. Logo Principal (Cuadrado Verde) */}
        <View className="bg-green-500 w-24 h-24 rounded-3xl items-center justify-center mb-8 shadow-lg shadow-green-200/50">
           {/* Usamos Feather, pero ajustamos el icono para que parezca una hoja sólida */}
           <Feather name="link" size={48} color="white" />
        </View>

        {/* 2. Título de la App */}
        <Text className="text-3xl font-bold text-gray-800 tracking-tight mb-3">
          PlantEar
        </Text>

        {/* 3. Subtítulo "Loading..." */}
        <Text className="text-green-600 text-lg font-medium mb-6">
          Loading your plants...
        </Text>

        {/* 4. Puntos Animados (...) */}
        <View className="flex-row gap-2 items-center">
            
            {/* 3. Convertimos cada punto en Animated.View y le asignamos su escala */}
            <Animated.View style={{ transform: [{ scale: dot1 }] }}>
                <View className="w-2.5 h-2.5 rounded-full bg-green-500"></View>
            </Animated.View>

            <Animated.View style={{ transform: [{ scale: dot2 }] }}>
                <View className="w-2.5 h-2.5 rounded-full bg-green-500"></View>
            </Animated.View>
            <Animated.View style={{ transform: [{ scale: dot3 }] }}>
                <View className="w-2.5 h-2.5 rounded-full bg-green-500"></View>
            </Animated.View>

        </View>

      </View>

      {/* --- FOOTER (Logo Pequeño Abajo Izquierda) --- */}
      <View className="absolute bottom-12 left-8 flex-row items-center gap-2 opacity-60">
        <Feather name='arrow-down' size={18} color="#4b5563" />
        <Text className="text-gray-600 font-semibold text-sm tracking-wide">
            PlantEar
        </Text>
      </View>

    </SafeAreaView>
  );
}