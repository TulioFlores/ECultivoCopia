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
    { usuarioId: "bd9420b8-1c90-4e0f-b544-1f83f7f35440", dispositivoId: "a0a105b0-99a0-4996-9398-a5c891f12672" },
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
    </div>
  );
};
