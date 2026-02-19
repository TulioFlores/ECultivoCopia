import React, { useState, useEffect } from 'react';
import { View, Text, Image, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StatusBanner } from './StatusBanner';

interface PlantDetailCardProps {
  usuarioId: string;
  dispositivoId: string;  
}

export const PlantDetailCard = ({ usuarioId, dispositivoId }: PlantDetailCardProps) => {

  // 1. Estados para manejar los datos, la carga y posibles errores
  const [plantData, setPlantData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 2. Efecto para obtener los datos del endpoint
  useEffect(() => {
    const fetchPlantDetails = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `http://127.0.0.1:3000/api/dispositivos/usuario/${usuarioId}/detalle/${dispositivoId}`
        );
        
        if (!response.ok) throw new Error('Error en la respuesta de la API');
        
        const json = await response.json();
        // Guardamos el objeto "datos" que viene del backend
        setPlantData(json.datos); 
      } catch (error) {
        console.error('Error cargando detalles de la planta:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (usuarioId && dispositivoId) {
      fetchPlantDetails();
    }
  }, [usuarioId, dispositivoId]);

  // 3. Vista de Carga
  if (isLoading) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-96 justify-center items-center">
        <ActivityIndicator size="large" color="#10B981" />
        <Text className="text-gray-400 mt-3 font-medium">Cargando detalles...</Text>
      </View>
    );
  }

  // 4. Vista si no hay datos
  if (!plantData) {
    return (
      <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-96 justify-center items-center">
        <Feather name="alert-circle" size={32} color="#9ca3af" />
        <Text className="text-gray-400 mt-3 font-medium">No se encontró el dispositivo.</Text>
      </View>
    );
  }

  // 5. Renderizado Principal (Usando los campos de tu base de datos)
  return (
    <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 ">
      
      {/* 1. Imagen Principal */}
      <View className="h-48 md:h-64 rounded-2xl overflow-hidden bg-gray-50 relative mb-5 justify-center items-center">
        {plantData.image_url ? (
          <Image
            // 👇 Aquí usamos "uri" porque ahora es un enlace de internet (Cloudinary)
            source={{ uri: plantData.image_url }} 
            style={{
              width: '100%',
              height: '100%',
              resizeMode: 'contain' // Cambiado a 'cover' para que la foto llene el espacio sin deformarse
            }}
          />
        ) : (
          // Un placeholder por si alguna planta aún no tiene foto en la BD
          <Feather name="image" size={48} color="#D1D5DB" />
        )}
      </View>
        
      {/* 2. Título (Alias) y Especie */}
      <View className="mb-5">
        <View className="flex-row justify-between items-start">
            <View>
                <Text className="text-xl font-bold text-gray-900 mb-1">
                  {plantData.alias} {/* 👈 Mapeado desde la BD */}
                </Text>
                
                <View className="flex-row items-center">
                  <Feather name="anchor" size={14} color="#10B981" style={{ marginRight: 6 }} /> 
                  <Text className="text-gray-500 italic text-sm">
                    {plantData.especie} {/* 👈 Mapeado desde la BD */}
                  </Text>
                </View>
            </View>
        </View>
      </View>

      {/* Separador */}
      <View className="h-[1px] bg-gray-100 w-full mb-5" />

      {/* 3. Información Técnica (Grid) */}
      <View className="flex-col md:flex-row md:items-center gap-4 w-full">
        
        {/* Fila MAC Address */}
        <View className="flex-row justify-center items-center md:flex-1">
          <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center mr-3">
            <Feather name="wifi" size={20} color="#3B82F6" />
          </View>
          <View>
            <Text className="text-xs text-gray-400 font-medium">Dispositivo</Text>
            <Text className="text-sm text-gray-700 font-semibold">
              {plantData.mac_address} {/* 👈 Mapeado desde la BD */}
            </Text>
          </View>
        </View>

        {/* Fila Fecha Registro */}
        <View className="flex-row justify-center items-center md:flex-1">
          <View className="w-10 h-10 bg-purple-50 rounded-xl items-center justify-center mr-3">
            <Feather name="calendar" size={20} color="#9333EA" />
          </View>
          <View>
            <Text className="text-xs text-gray-400 font-medium">Registrado</Text>
            <Text className="text-sm text-gray-700 font-semibold">
              {plantData.fecha_vinculacion} {/* 👈 Ya viene formateada "Nov 14, 2024" gracias a TO_CHAR */}
            </Text>
          </View>
        </View>

        {/* Status Banner */}
        <View className="md:flex-1">
          <StatusBanner status='Saludable'/>
        </View>
        
      </View>
      
    </View>
  );
};

export default PlantDetailCard;