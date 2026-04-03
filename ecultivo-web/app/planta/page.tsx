"use client";

import Navbar from "@/components/Navbar";
import { PlantDetailCard } from "@/components/Planta/PlantaDetailCard";
import { SensorReadingsGrid } from "@/components/Planta/SensorsDataGrid";

export default function PlantaPage() {
  return (
    <main className="min-h-screen bg-(--color-gray-50)">
      <Navbar activeRoute="planta" />

      {/* Contenedor principal centrado con ancho máximo */}
      <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-8">

        {/* Cabecera */}
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-(--color-gray-900)">Detalle de Planta</h1>
          <p className="text-sm text-(--color-gray-500)">Monstera Deliciosa</p>
        </header>

        {/* Grid responsivo: 
          - Móvil: 1 columna (uno debajo de otro)
          - Desktop (lg): 3 columnas (1/3 para detalle, 2/3 para sensores)
        */}
        <div className="grid gap-6 lg:grid-cols-3 items-start">

          {/* Lado izquierdo: Ocupa 2 de las 5 columnas (40%) */}
          <div className="lg:col-span-1 min-w-0">
            <PlantDetailCard
              dispositivoId="5520cfe2-86a5-4262-b6bc-b15ff3e37766"
              usuarioId="bfc534e7-d623-4d3e-aca3-7e7a4a69a456"
            />
          </div>

          {/* Lado derecho: Ocupa 3 de las 5 columnas (60%) */}
          <div className="lg:col-span-2 min-w-0">
            <SensorReadingsGrid
              usuarioId="bfc534e7-d623-4d3e-aca3-7e7a4a69a456"
              dispositivoId="d99a6591-5c77-4165-a0a6-b9ad8e628967"
            />
          </div>

        </div>
      </div>
    </main>
  );
}