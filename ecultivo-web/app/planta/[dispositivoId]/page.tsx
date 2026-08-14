"use client";

import { use } from "react";
import { PlantaContainer } from "@/components/Planta/PlantaContainer";
import { ChatbotLauncher } from "@/components/Home/ChatbotLauncher";

export default function PlantaPage({ params }: { params: Promise<{ dispositivoId: string }> }) {
  const { dispositivoId } = use(params);

  if (!dispositivoId) return null;

  return (
    <>
      <PlantaContainer
        dispositivoId={dispositivoId}
      />
      <ChatbotLauncher />
    </>
  );
}
