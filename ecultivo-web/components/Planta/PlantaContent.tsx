"use client";

import React, { useState, useEffect } from 'react';
import { Wifi } from "lucide-react";
import { PlantDetailCard } from "./PlantaDetailCard";
import { SensorReadingsGrid } from "./SensorsDataGrid";
import ChangeWifiModal from "./ChangeWifiModal";
import { IrrigationPanel } from "./IrrigationPanel";

interface PlantaContentProps {
  dispositivoId: string;
  usuarioId: string;
}

export const PlantaContent = ({ dispositivoId, usuarioId }: PlantaContentProps) => {
  const [isWifiModalOpen, setIsWifiModalOpen] = useState(false);
  const [macAddress, setMacAddress] = useState<string | null>(null);

  useEffect(() => {
    const fetchMac = async () => {
      try {
        const response = await fetch(`/api/dispositivos/usuario/${usuarioId}/detalle/${dispositivoId}`);
        const json = await response.json();
        if (response.ok && json.datos?.mac_address) {
          setMacAddress(json.datos.mac_address);
        }
      } catch (error) {
        console.error("Error obteniendo MAC:", error);
      }
    };
    fetchMac();
  }, [usuarioId, dispositivoId]);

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

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        <div className="lg:col-span-1 flex flex-col gap-6 min-w-0">
          <PlantDetailCard
            dispositivoId={dispositivoId}
            usuarioId={usuarioId}
          />
          {macAddress && <IrrigationPanel macAddress={macAddress} />}
        </div>

        <div className="lg:col-span-2 min-w-0">
          <SensorReadingsGrid
            usuarioId={usuarioId}
            dispositivoId={dispositivoId}
          />
        </div>
      </div>

      <ChangeWifiModal 
        isOpen={isWifiModalOpen} 
        onClose={() => setIsWifiModalOpen(false)} 
      />
    </>
  );
};

