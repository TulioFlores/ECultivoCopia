"use client";

import React, { useEffect, useState } from 'react';
import { PlantDetailCard } from "@/components/Planta/PlantaDetailCard";
import { getCookie } from "@/lib/cookies";

interface Plant {
  dispositivoId: string;
}

interface PlantGridProps {
  plants?: Plant[];
}

export const PlantGrid = ({ plants: initialPlants }: PlantGridProps) => {
  const [plants, setPlants] = useState<Plant[]>(initialPlants || []);

  useEffect(() => {
    const fetchAllPlants = async () => {
      try {
        const response = await fetch(`/api/dispositivos`);
        const json = await response.json();
        
        if (response.ok && json.datos) {
          // Mapeamos los datos para que coincidan con la interfaz Plant
          const formattedPlants = json.datos.map((d: any) => ({
            dispositivoId: d.id
          }));
          setPlants(formattedPlants);
        }
      } catch (error) {
        console.error("Error obteniendo lista de dispositivos:", error);
      }
    };

    if (!initialPlants || initialPlants.length === 0) {
      fetchAllPlants();
    } else {
      setPlants(initialPlants);
    }
  }, [initialPlants]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {plants.map((plant, index) => (
        <PlantDetailCard
          key={index}
          dispositivoId={plant.dispositivoId}
        />
      ))}
    </div>
  );
};

