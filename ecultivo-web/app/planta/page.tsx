"use client";

import { useEffect, useState } from "react";
import { PlantaContainer } from "@/components/Planta/PlantaContainer";
import { getCookie } from "@/lib/cookies";

export default function PlantaPage() {
  const [ids, setIds] = useState<{ dispositivoId: string; usuarioId: string } | null>(null);

  useEffect(() => {
    const dispositivoId = getCookie("dispositivoId");
    const usuarioId = getCookie("usuarioId");

    if (dispositivoId && usuarioId) {
      setIds({ dispositivoId, usuarioId });
    }
  }, []);

  if (!ids) return null; // O un spinner de carga

  return (
    <PlantaContainer
      dispositivoId={ids.dispositivoId}
      usuarioId={ids.usuarioId}
    />
  );
}