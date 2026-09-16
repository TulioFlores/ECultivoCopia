"use client";

import React, { useState, useEffect } from 'react';
import Navbar from "@/components/Navbar";
import AddPlantModal from "@/components/Home/AddPlantModal";
import { HomeHeader } from "./HomeHeader";
import { PlantGrid, Plant } from "./PlantGrid";
const DEMO_PLANT: Plant = {
  dispositivoId: "demo-invernadero-principal",
  plantData: {
    alias: "Mi tomate",
    mac_address: "24:0A:C4:00:01:10",
    image_url: "https://res.cloudinary.com/dgve05w75/image/upload/v1787198563/ecultivo/plantas/migyhobit4dgwovpjm7z.jpg",
    ultima_conexion: new Date().toISOString(),
    fecha_vinculacion: "2026-08-15T12:00:00.000Z",
    nombre_comun: "Tomate",
    ultima_prediccion: "normal",
    confianza: 0.96,
    horas_para_estres: 48,
    cluster_id: 1,
  },
};

export const HomeContainer = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [plants] = useState<Plant[]>([DEMO_PLANT]);


  return (
    <div className="min-h-screen bg-bg-main relative">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <HomeHeader
          plantCount={plants.length}
          onAddPlant={() => setIsModalOpen(true)}
        />

        <PlantGrid plants={plants} />

        <AddPlantModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => undefined}
        />
      </main>
    </div>
  );
};

