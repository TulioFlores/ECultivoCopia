import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router'; // O el router que uses
import { Feather } from '@expo/vector-icons';
import { SensorCard } from '../SensorCard'; // Tu componente de tarjeta individual

// 👇 1. DICCIONARIO DE ESTILOS (El Mapper)
// Esto asocia el nombre que viene de tu BD con el visual que quieres
const SENSOR_STYLES: Record<string, { icon: keyof typeof Feather.glyphMap; color: string }> = {
  // Ajusta las claves ('Temperatura del Aire') para que coincidan EXACTO con tu BD
  'Temperatura del Aire': { icon: 'thermometer', color: '#f59e0b' }, // Naranja
  'Detección de Lluvia':     { icon: 'cloud',       color: '#06b6d4' }, // Cian
  'Humedad de la Tierra':    { icon: 'droplet',     color: '#3b82f6' }, // Azul
  'Intensidad Lumínica':                  { icon: 'sun',         color: '#eab308' }, // Amarillo
  'Temperatura de la Tierra':                   { icon: 'activity',    color: '#8b5cf6' }, // Violeta
  'Sensor de Gas (Calidad del Aire)':                  { icon: 'wind',        color: '#64748b' }, // Gris
};

// Estilo por defecto si llega un sensor nuevo desconocido
const DEFAULT_STYLE = { icon: 'cpu', color: '#9ca3af' };

interface SensorReadingsGridProps {
  usuarioId: string;
  dispositivoId: string;
}

export const SensorReadingsGrid = ({ usuarioId, dispositivoId }: SensorReadingsGridProps) => {
  
  const [readings, setReadings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLecturas = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `http://127.0.0.1:3000/api/sensores/usuario/${usuarioId}/dispositivo/${dispositivoId}/ultimas`
        );
        const json = await response.json();
        
        if (json.datos) {
          setReadings(json.datos);
        }
      } catch (error) {
        console.error("Error cargando sensores:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (usuarioId && dispositivoId) fetchLecturas();
  }, [usuarioId, dispositivoId]);

  // Renderizado de carga
  if (isLoading) {
    return (
      <View className="bg-white p-8 rounded-2xl shadow-sm items-center justify-center">
        <ActivityIndicator size="small" color="#10B981" />
        <Text className="text-gray-400 text-xs mt-2">Sincronizando sensores...</Text>
      </View>
    );
  }

  // Renderizado si no hay datos
  if (readings.length === 0) {
    return (
      <View className="bg-white p-6 rounded-2xl shadow-sm items-center">
        <Feather name="slash" size={24} color="#D1D5DB" />
        <Text className="text-gray-400 text-sm mt-2">Sin lecturas recientes</Text>
      </View>
    );
  }

  return (
    <View className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
      
      {/* Cabecera */}
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-lg font-bold text-gray-800">Lecturas Actuales</Text>
        <Link href="/AnalyticsScreen" className="text-emerald-600 text-sm font-medium">
          Ver Historial
        </Link>
      </View>

      {/* Grid de Sensores */}
      <View className="flex-row w-full">
        <View className="flex-row flex-wrap w-full -m-2"> 
        {/* -m-2 compensa el p-2 de los hijos para alineación perfecta */}
          
          {readings.map((sensor, index) => {
            // Buscamos el estilo según el nombre que viene de la BD
            // Si no existe, usa DEFAULT_STYLE (así no crashea la app)
            // as keyof... es un truco de TypeScript para Feather
            const style = SENSOR_STYLES[sensor.nombre] || DEFAULT_STYLE;
            
            return (
              <View key={index} className="w-1/2 md:w-1/4 p-2">
                <SensorCard
                  icon={style.icon as any} 
                  label={sensor.nombre}
                  // Combinamos valor y unidad (ej: "24.5 °C")
                  value={`${sensor.valor} ${sensor.unidad_medida}`}
                  color={style.color}
                />
              </View>
            );
          })}

        </View>
      </View>

    </View>
  );
};