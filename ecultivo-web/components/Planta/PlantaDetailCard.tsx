"use client";

import React, { useState, useEffect } from 'react';
// Importamos los iconos web equivalentes
import { Loader2, AlertCircle, Image as ImageIcon, Leaf, Wifi, Calendar } from 'lucide-react';
import { StatusBanner } from './StatusBanner'; // Asumo que también lo pasarás a web

interface PlantDetailCardProps {
  usuarioId: string;
  dispositivoId: string;  
}

export const PlantDetailCard = ({ usuarioId, dispositivoId }: PlantDetailCardProps) => {

  const [plantData, setPlantData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPlantDetails = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `http://127.0.0.1:3000/api/dispositivos/usuario/${usuarioId}/detalle/${dispositivoId}`
        );
        if (!response.ok) throw new Error('Error en la respuesta de la API');
        const json = await response.json();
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

  // 1. Vista de Carga
  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-96 flex flex-col justify-center items-center">
        <Loader2 className="animate-spin text-(--color-primary-green-500) mb-3" size={32} />
        <p className="text-(--color-gray-400) font-medium">Cargando detalles...</p>
      </div>
    );
  }

  // 2. Vista si no hay datos
  if (!plantData) {
    return (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100) h-96 flex flex-col justify-center items-center">
        <AlertCircle className="text-(--color-gray-400) mb-3" size={36} />
        <p className="text-(--color-gray-400) font-medium">No se encontró el dispositivo.</p>
      </div>
    );
  }

  // 3. Renderizado Principal
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-(--color-gray-100)">
      
      {/* 1. Imagen Principal */}
      <div className="h-48 md:h-64 rounded-2xl overflow-hidden bg-(--color-gray-50) relative mb-5 flex justify-center items-center">
        {plantData.image_url ? (
          <img
            src={plantData.image_url} 
            alt={`Foto de ${plantData.alias}`}
            // object-cover hace que llene el espacio sin deformarse (lo que querías hacer en móvil)
            className="w-full h-full object-cover" 
          />
        ) : (
          <ImageIcon className="text-(--color-gray-300)" size={48} />
        )}
      </div>
        
      {/* 2. Título (Alias) y Especie */}
      <div className="mb-5">
        <div className="flex justify-between items-start">
            <div>
                <h2 className="text-xl font-bold text-(--color-gray-900) mb-1">
                  {plantData.alias}
                </h2>
                
                <div className="flex items-center text-(--color-gray-500)">
                  <Leaf size={16} className="text-(--color-primary-green-500) mr-2" /> 
                  <span className="italic text-sm">
                    {plantData.nombre_comun}
                  </span>
                </div>
            </div>
        </div>
      </div>

      {/* Separador */}
      <hr className="border-(--color-gray-100) w-full mb-5" />

      {/* 3. Información Técnica (Grid) */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 w-full">
        
        {/* Fila MAC Address */}
        <div className="flex items-center md:flex-1">
          <div className="w-10 h-10 bg-(--color-tech-wifi-bg) rounded-xl flex items-center justify-center mr-3">
            <Wifi size={20} className="text-(--color-tech-wifi-icon)" />
          </div>
          <div>
            <p className="text-xs text-(--color-gray-400) font-medium">Dispositivo</p>
            <p className="text-sm text-(--color-gray-700) font-semibold">
              {plantData.mac_address}
            </p>
          </div>
        </div>

        {/* Fila Fecha Registro */}
        <div className="flex items-center md:flex-1">
          <div className="w-10 h-10 bg-(--color-tech-date-bg) rounded-xl flex items-center justify-center mr-3">
            <Calendar size={20} className="text-(--color-tech-date-icon)" />
          </div>
          <div>
            <p className="text-xs text-(--color-gray-400) font-medium">Registrado</p>
            <p className="text-sm text-(--color-gray-700) font-semibold">
              {plantData.fecha_vinculacion}
            </p>
          </div>
        </div>

        {/* Status Banner */}
        <div className="md:flex-1">
          <StatusBanner status='Saludable'/>
        </div>
        
      </div>
      
    </div>
  );
};

export default PlantDetailCard;