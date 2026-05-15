"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PlantaContainer } from "@/components/Planta/PlantaContainer";

function PlantaContent() {
  const searchParams = useSearchParams();
  const dispositivoId = searchParams.get("dispositivoId");

  if (!dispositivoId) return null; // O un spinner de carga

  return (
    <PlantaContainer
      dispositivoId={dispositivoId}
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

