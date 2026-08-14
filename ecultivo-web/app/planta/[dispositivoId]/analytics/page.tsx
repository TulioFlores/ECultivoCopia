"use client";

import { use } from "react";
import { AnalyticsContainer } from '@/components/AnalyticsScreen/AnalyticsContainer';
import { ChatbotLauncher } from '@/components/Home/ChatbotLauncher';

export default function AnalyticsScreen({ params }: { params: Promise<{ dispositivoId: string }> }) {
  const { dispositivoId } = use(params);

  return (
    <>
      <AnalyticsContainer dispositivoId={dispositivoId} />
      <ChatbotLauncher />
    </>
  );
}
