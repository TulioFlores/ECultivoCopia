"use client";

import React, { useEffect, useState } from 'react';
import { PlantDetailCard } from "@/components/Planta/PlantaDetailCard";
import { getCookie } from "@/lib/cookies";

interface Plant {
  usuarioId: string;
  dispositivoId: string;
}

interface PlantGridProps {
  plants?: Plant[];
}

export const PlantGrid = ({ plants: initialPlants }: PlantGridProps) => {
  const [plants, setPlants] = useState<Plant[]>(initialPlants || []);

  useEffect(() => {
    // Si no se pasaron plantas por props, intentamos obtener la principal de las cookies
    if (!initialPlants || initialPlants.length === 0) {
      const usuarioId = getCookie("usuarioId");
      const dispositivoId = getCookie("dispositivoId");

      if (usuarioId && dispositivoId) {
        setPlants([{ usuarioId, dispositivoId }]);
      }
    } else {
      setPlants(initialPlants);
    }
  }, [initialPlants]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {plants.map((plant, index) => (
        <PlantDetailCard
          key={index}
          usuarioId={plant.usuarioId}
          dispositivoId={plant.dispositivoId}
        />
      ))}
    </div>
  );
};

