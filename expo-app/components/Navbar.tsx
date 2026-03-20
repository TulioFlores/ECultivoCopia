import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Definimos los props por si después quieres pasarle la ruta activa dinámicamente
interface NavbarProps {
  activeRoute?: 'Inicio' | 'Perfil';
}

export default function Navbar({ }: NavbarProps) {
  return (
    <View className="flex-row justify-between items-center bg-white px-4 md:px-8 py-4 w-full shadow-sm border-b border-gray-100">
      
      {/* Logo de la marca */}
      <Text className="text-2xl font-extrabold text-green-900 tracking-tight">
        ECultivo
      </Text>

      {/* Menú Desktop (Se oculta en móvil usando md:flex) */}
      <View className="hidden md:flex md:flex-row items-center gap-8">
        
        {/* Opción: Inicio (Activa según la imagen) */}
        <TouchableOpacity className="flex-row items-center border-b-2 border-green-600 pb-1">
          <Ionicons name="home" size={20} color="#16a34a" />
          <Text className="ml-2 text-green-600 font-semibold text-base">
            Inicio
          </Text>
        </TouchableOpacity>

        {/* Opción: Perfil */}
        <TouchableOpacity className="flex-row items-center pb-1 border-b-2 border-transparent hover:border-gray-200">
          <Ionicons name="person" size={20} color="#6b7280" />
          <Text className="ml-2 text-gray-500 font-medium text-base">
            Perfil
          </Text>
        </TouchableOpacity>

        {/* Opción: Cerrar sesión */}
        <TouchableOpacity className="flex-row items-center pb-1 ml-4">
          <Ionicons name="log-out-outline" size={22} color="#dc2626" />
          <Text className="ml-2 text-red-600 font-medium text-base">
            Cerrar sesión
          </Text>
        </TouchableOpacity>

      </View>

      {/* Menú Móvil - Icono de Hamburguesa (Se oculta en desktop usando md:hidden) */}
      <TouchableOpacity className="md:hidden p-2">
        <Ionicons name="menu" size={28} color="#1f2937" />
      </TouchableOpacity>

    </View>
  );
}