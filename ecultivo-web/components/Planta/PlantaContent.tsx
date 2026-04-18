"use client";

import React from 'react';
import { PlantDetailCard } from "./PlantaDetailCard";
import { SensorReadingsGrid } from "./SensorsDataGrid";

interface PlantaContentProps {
  dispositivoId: string;
  usuarioId: string;
}

export const PlantaContent = ({ dispositivoId, usuarioId }: PlantaContentProps) => {
  return (
    <div className="grid gap-6 lg:grid-cols-3 items-start">
      <div className="lg:col-span-1 min-w-0">
        <PlantDetailCard
          dispositivoId={dispositivoId}
          usuarioId={usuarioId}
        />
      </div>

      <div className="lg:col-span-2 min-w-0">
        <SensorReadingsGrid
          usuarioId={usuarioId}
          dispositivoId={dispositivoId}
        />
      </div>
    </div>
  );
};
