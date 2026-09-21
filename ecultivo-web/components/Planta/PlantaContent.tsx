"use client";

import React, { useState, useEffect } from 'react';
import { Wifi } from "lucide-react";
import { PlantDetailCard } from "./PlantaDetailCard";
import { SensorReadingsGrid } from "./SensorsDataGrid";
import ChangeWifiModal from "./ChangeWifiModal";
import { IrrigationPanel } from "./IrrigationPanel";
import ClimaCard from '../Clima/ClimaCard';

interface PlantaContentProps {
  dispositivoId: string;
}

export const PlantaContent = ({ dispositivoId }: PlantaContentProps) => {
  const [isWifiModalOpen, setIsWifiModalOpen] = useState(false);
  const [nombrePlanta, setNombrePlanta] = useState('');
  const [macAddress, setMacAddress] = useState<string | null>(null);

  useEffect(() => {
    const fetchMac = async () => {
      try {
        const response = await fetch(`/api/dispositivos/${dispositivoId}`);
        const json = await response.json();
        if (response.ok) setNombrePlanta(json.datos?.alias || json.datos?.nombre_comun || "");
        if (response.ok && json.datos?.mac_address) {
          setMacAddress(json.datos.mac_address);
        }
      } catch (error) {
        console.error("Error obteniendo MAC:", error);
      }
    };
    fetchMac();
  }, [dispositivoId]);

  return (
    <>
      <div className="mb-6 flex justify-end">
        <button
          onClick={() => setIsWifiModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-semibold hover:bg-blue-100 transition-all border border-blue-200 shadow-sm active:scale-95"
        >
          <Wifi size={18} />
          Cambiar Red Wi-Fi
        </button>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6 [&>div>div]:rounded-2xl [&>div>section]:rounded-2xl">
        <div className="flex min-w-0 [&>div]:flex-1 lg:[&>div>.group]:flex-1 lg:[&>div>.group]:min-h-64">
          <PlantDetailCard
            dispositivoId={dispositivoId}
          />
        </div>

        <div className="flex min-w-0 [&>div]:flex-1">
          <SensorReadingsGrid
            dispositivoId={dispositivoId}
          />
        </div>

        <div className="flex min-w-0 [&>div]:flex-1">
          <IrrigationPanel dispositivoId={dispositivoId} />
        </div>

        <div className="flex min-w-0 [&>section]:flex-1">
          <ClimaCard nombrePlanta={nombrePlanta} key={dispositivoId} dispositivoId={dispositivoId} />
        </div>
      </div>

      <ChangeWifiModal 
        isOpen={isWifiModalOpen} 
        onClose={() => setIsWifiModalOpen(false)} 
      />
    </>
  );
};
