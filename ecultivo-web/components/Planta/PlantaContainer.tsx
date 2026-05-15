"use client";

import React from 'react';
import Navbar from "@/components/Navbar";
import { PlantaHeader } from "./PlantaHeader";
import { PlantaContent } from "./PlantaContent";

interface PlantaContainerProps {
  dispositivoId: string;
}

export const PlantaContainer = ({ dispositivoId }: PlantaContainerProps) => {
  return (
    <main className="min-h-screen bg-bg-main">
      <Navbar />

      <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-8">
        <PlantaHeader />

        <PlantaContent
          dispositivoId={dispositivoId}
        />
      </div>
    </main>
  );
};
