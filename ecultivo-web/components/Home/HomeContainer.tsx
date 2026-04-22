"use client";

import React, { useState } from 'react';
import Navbar from "@/components/Navbar";
import AddPlantModal from "@/components/Home/AddPlantModal";
import { HomeHeader } from "./HomeHeader";
import { PlantGrid } from "./PlantGrid";

import { Chatbot } from "./Chatbot";

export const HomeContainer = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const dummyPlants = [
    { usuarioId: "bfc534e7-d623-4d3e-aca3-7e7a4a69a456", dispositivoId: "d99a6591-5c77-4165-a0a6-b9ad8e628967" },
  ];

  return (
    <div className="min-h-screen bg-bg-main relative">
      <Navbar activeRoute="inicio" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <HomeHeader 
          plantCount={dummyPlants.length} 
          onAddPlant={() => setIsModalOpen(true)} 
        />

        <PlantGrid plants={dummyPlants} />

        <AddPlantModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
        />
      </main>

      <Chatbot />
    </div>
  );
};
