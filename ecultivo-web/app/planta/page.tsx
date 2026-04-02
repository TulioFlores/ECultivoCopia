"use client";

import Navbar from "@/components/Navbar";
import { PlantDetailCard } from "@/components/Planta/PlantaDetailCard";
import { SensorReadingsGrid } from "@/components/Planta/SensorsDataGrid";
import { IrrigationPanel } from "@/components/Planta/IrrigationPanel";

export default function PlantaPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar activeRoute="planta" />
      <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-8">
        <h1 className="text-3xl font-bold text-gray-900">Detalle de Planta</h1>
        <p className="text-sm text-gray-500">Monstera Deliciosa</p>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PlantDetailCard dispositivoId='5520cfe2-86a5-4262-b6bc-b15ff3e37766' usuarioId='bfc534e7-d623-4d3e-aca3-7e7a4a69a456'/>
            <div className="mt-4">
              <SensorReadingsGrid usuarioId="bfc534e7-d623-4d3e-aca3-7e7a4a69a456" 
                        dispositivoId="d99a6591-5c77-4165-a0a6-b9ad8e628967"  />
            </div>
          </div>
          <aside className="space-y-4">
            <IrrigationPanel lastIrrigated="Hace 2 días" onActivate={() => alert('Riego activado')} />
          </aside>
        </div>
      </div>
    </main>
  );
}
