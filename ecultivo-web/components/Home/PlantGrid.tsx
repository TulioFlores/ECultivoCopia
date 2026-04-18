"use client";

import React from 'react';
import { PlantDetailCard } from "@/components/Planta/PlantaDetailCard";

interface Plant {
  usuarioId: string;
  dispositivoId: string;
}

interface PlantGridProps {
  plants: Plant[];
}

export const PlantGrid = ({ plants }: PlantGridProps) => {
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
