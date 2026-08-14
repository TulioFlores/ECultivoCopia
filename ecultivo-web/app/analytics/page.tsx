"use client";

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnalyticsContainer } from '@/components/AnalyticsScreen/AnalyticsContainer';
import { ChatbotLauncher } from '@/components/Home/ChatbotLauncher';

function AnalyticsContent() {
  const searchParams = useSearchParams();
  const dispositivoId = searchParams.get('dispositivoId');

  if (!dispositivoId) {
    return <div className="p-10 text-center">Falta el ID del dispositivo</div>;
  }

  return <AnalyticsContainer dispositivoId={dispositivoId} />;
}

export default function AnalyticsScreen() {
  return (
    <Suspense fallback={null}>
      <AnalyticsContent />
      <ChatbotLauncher />
    </Suspense>
  );
}