"use client";

import React, { useState, useEffect } from 'react';
import Navbar from "@/components/Navbar";
import AddPlantModal from "@/components/Home/AddPlantModal";
import { HomeHeader } from "./HomeHeader";
import { PlantGrid } from "./PlantGrid";
import { getCookie } from "@/lib/cookies";

export const HomeContainer = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [plants, setPlants] = useState<{ dispositivoId: string }[]>([]);

  const fetchUserPlants = async () => {
    try {
      const response = await fetch(`/api/dispositivos`);
      const json = await response.json();

      if (response.ok && json.datos) {
        const formattedPlants = json.datos.map((d: any) => ({
          dispositivoId: d.id
        }));
        setPlants(formattedPlants);
      }
    } catch (error) {
      console.error("Error cargando plantas en HomeContainer:", error);
    }
  };

  useEffect(() => {
    fetchUserPlants();
  }, []);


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
          onSuccess={fetchUserPlants}
        />
      </main>
    </div>
  );
};

