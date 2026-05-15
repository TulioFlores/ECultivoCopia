"use client";

import { use } from "react";
import { AnalyticsContainer } from '@/components/AnalyticsScreen/AnalyticsContainer';

export default function AnalyticsScreen({ params }: { params: Promise<{ dispositivoId: string }> }) {
  const { dispositivoId } = use(params);

  return (
    <AnalyticsContainer dispositivoId={dispositivoId} />
  );
}
