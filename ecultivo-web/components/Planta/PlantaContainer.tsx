"use client";

import React from 'react';
import Navbar from "@/components/Navbar";
import { PlantaHeader } from "./PlantaHeader";
import { PlantaContent } from "./PlantaContent";

interface PlantaContainerProps {
  dispositivoId: string;
  usuarioId: string;
}

export const PlantaContainer = ({ dispositivoId, usuarioId }: PlantaContainerProps) => {
  return (
    <main className="min-h-screen bg-bg-main">
      <Navbar activeRoute="planta" />

      <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-8">
        <PlantaHeader />

        <PlantaContent
          dispositivoId={dispositivoId}
          usuarioId={usuarioId}
        />
      </div>
    </main>
  );
};
