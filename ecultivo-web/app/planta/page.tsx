"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PlantaContainer } from "@/components/Planta/PlantaContainer";

function PlantaContent() {
  const searchParams = useSearchParams();
  const dispositivoId = searchParams.get("dispositivoId");
  const usuarioId = searchParams.get("usuarioId");

  if (!dispositivoId || !usuarioId) return null; // O un spinner de carga

  return (
    <PlantaContainer
      dispositivoId={dispositivoId}
      usuarioId={usuarioId}
    />
  );
}

export default function PlantaPage() {
  return (
    <Suspense fallback={null}>
      <PlantaContent />
    </Suspense>
  );
}

