"use client";

import { useSearchParams } from "next/navigation";
import { PlantaContainer } from "@/components/Planta/PlantaContainer";

export default function PlantaPage() {
  const searchParams = useSearchParams();
  const dispositivoId = searchParams.get("dispositivoId") || "a0a105b0-99a0-4996-9398-a5c891f12672";
  const usuarioId = searchParams.get("usuarioId") || "bd9420b8-1c90-4e0f-b544-1f83f7f35440";

  return (
    <PlantaContainer
      dispositivoId={dispositivoId}
      usuarioId={usuarioId}
    />
  );
}