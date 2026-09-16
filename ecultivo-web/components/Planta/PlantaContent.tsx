"use client";

import React, { useState, useEffect } from 'react';
import { Wifi } from "lucide-react";
import { PlantDetailCard } from "./PlantaDetailCard";
import { SensorReadingsGrid } from "./SensorsDataGrid";
import ChangeWifiModal from "./ChangeWifiModal";
import { IrrigationPanel } from "./IrrigationPanel";

interface PlantaContentProps {
  dispositivoId: string;
}

const DEMO_DEVICE_ID = "demo-invernadero-principal";
const DEMO_PLANT = {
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
};

export const PlantaContent = ({ dispositivoId }: PlantaContentProps) => {
  const [isWifiModalOpen, setIsWifiModalOpen] = useState(false);
  const [macAddress, setMacAddress] = useState<string | null>(null);

  useEffect(() => {
    const fetchMac = async () => {
      if (dispositivoId === DEMO_DEVICE_ID) {
        setMacAddress(DEMO_PLANT.mac_address);
        return;
      }
      try {
        const response = await fetch(`/api/dispositivos/${dispositivoId}`);
        const json = await response.json();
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

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        <div className="lg:col-span-1 flex flex-col gap-6 min-w-0">
          <PlantDetailCard
            dispositivoId={dispositivoId}
            plantData={dispositivoId === DEMO_DEVICE_ID ? DEMO_PLANT : undefined}
          />
          <IrrigationPanel dispositivoId={dispositivoId} />
        </div>

        <div className="lg:col-span-2 min-w-0">
          <SensorReadingsGrid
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
