import Navbar from "@/components/Navbar";
import { PlantDetailCard } from "@/components/Planta/PlantaDetailCard";
import { Plus } from "lucide-react";

export default function HomePage() {
  // Lista de prueba para renderizar la cuadrícula de 6 plantas según el mockup
  const dummyPlants = [
    { usuarioId: "bfc534e7-d623-4d3e-aca3-7e7a4a69a456", dispositivoId: "d99a6591-5c77-4165-a0a6-b9ad8e628967" },
  ];

  return (
    <div className="min-h-screen bg-bg-main">
      <Navbar activeRoute="inicio" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Encabezado Principal */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-content-main mb-1">
              Mis Plantas
            </h1>
            <p className="text-content-muted text-sm">
              Monitoreando {dummyPlants.length} plantas
            </p>
          </div>

          <button className="btn-primary mt-4 sm:mt-0 flex items-center justify-center gap-2">
            <Plus size={20} />
            Agregar Planta
          </button>
        </div>

        {/* Grid de Tarjetas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dummyPlants.map((plant, index) => (
            <PlantDetailCard
              key={index}
              usuarioId={plant.usuarioId}
              dispositivoId={plant.dispositivoId}
            />
          ))}
        </div>

      </main>
    </div>
  );
}
