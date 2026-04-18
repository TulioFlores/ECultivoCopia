"use client";

import React from 'react';
import { Plus } from "lucide-react";

interface HomeHeaderProps {
  plantCount: number;
  onAddPlant: () => void;
}

export const HomeHeader = ({ plantCount, onAddPlant }: HomeHeaderProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
      <div>
        <h1 className="text-3xl font-semibold text-content-main mb-1">
          Mis Plantas
        </h1>
        <p className="text-content-muted text-sm">
          Monitoreando {plantCount} plantas
        </p>
      </div>

      <button 
        onClick={onAddPlant}
        className="bg-brand-main text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 whitespace-nowrap hover:bg-brand-hover transition-colors mt-4 sm:mt-0 sm:ml-4"
      >
        <Plus size={20} />
        Agregar Planta
      </button>
    </div>
  );
};
