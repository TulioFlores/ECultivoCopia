"use client";

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { AnalyticsHeader } from "./AnalyticsHeader";
import { AnalyticsTimeRange } from "./AnalyticsTimeRange";
import { AnalyticsGrid } from "./AnalyticsGrid";
import { AnalyticsFooter } from "./AnalyticsFooter";
import { ForecastChart } from '@/components/Charts/ForecastChart';
import { TimeRangeOption } from '@/components/AnalyticsScreen/RangoTiempo';

interface AnalyticsContainerProps {
  dispositivoId: string;
}

export const AnalyticsContainer = ({ dispositivoId }: AnalyticsContainerProps) => {
  const [globalRange, setGlobalRange] = useState<TimeRangeOption>('30d');

  return (
    <div className="min-h-screen bg-bg-main flex flex-col">
      <Navbar />
      <main className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full pb-10">
        <AnalyticsHeader />
        <AnalyticsTimeRange currentRange={globalRange} onRangeChange={setGlobalRange} />

        {/* Pronóstico de estrés — tendencia + alerta visual */}
        <div className="mb-6">
          <ForecastChart dispositivoId={dispositivoId} />
        </div>

        <AnalyticsGrid dispositivoId={dispositivoId} rango={globalRange} />
      </main>
    </div>
  );
};
