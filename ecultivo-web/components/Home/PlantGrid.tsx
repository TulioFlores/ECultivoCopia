"use client";

import React, { useEffect, useState } from 'react';
import { PlantDetailCard, PlantData } from "@/components/Planta/PlantaDetailCard";
import { Sprout } from "lucide-react";

export interface Plant {
  dispositivoId: string;
  plantData?: PlantData;
}

interface PlantGridProps {
  plants?: Plant[];
}

export const PlantGrid = ({ plants: initialPlants }: PlantGridProps) => {
  const [plants, setPlants] = useState<Plant[]>(initialPlants || []);
  const [loading, setLoading] = useState(!initialPlants);

  useEffect(() => {
    const fetchAllPlants = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/dispositivos`);
        const json = await response.json();

        if (response.ok && json.datos) {
          // Mapeamos los datos completos (alias, especie, imagen, estado, conexión)
          const formattedPlants = json.datos.map((d: any) => ({
            dispositivoId: d.id,
            plantData: d
          }));
          setPlants(formattedPlants);
        }
      } catch (error) {
        console.error("Error obteniendo lista de dispositivos:", error);
      } finally {
        setLoading(false);
      }
    };

    if (!initialPlants || initialPlants.length === 0) {
      fetchAllPlants();
    } else {
      setPlants(initialPlants);
      setLoading(false);
    }
  }, [initialPlants]);

  if (loading) {
    return (
      <div className="rounded-lg border border-outline-subtle bg-surface p-8 text-center">
        <p className="text-sm text-content-muted">Cargando tus plantas...</p>
      </div>
    );
  }

  if (plants.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-outline-strong bg-surface p-8 sm:p-10 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-brand-soft text-brand-dark">
          <Sprout size={26} />
        </div>
        <h2 className="text-lg font-semibold text-content-main">
          Aun no tienes plantas o dispositivos conectados
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-content-muted">
          Cuando agregues una planta con su dispositivo ECultivo, aqui veras sus lecturas, estado y monitoreo en tiempo real.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {plants.map((plant, index) => (
        <PlantDetailCard
          key={index}
          dispositivoId={plant.dispositivoId}
          plantData={plant.plantData}
        />
      ))}
    </div>
  );
};

