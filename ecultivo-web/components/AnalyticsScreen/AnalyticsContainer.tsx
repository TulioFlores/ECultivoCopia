"use client";

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { AnalyticsHeader } from "./AnalyticsHeader";
import { AnalyticsTimeRange } from "./AnalyticsTimeRange";
import { AnalyticsGrid } from "./AnalyticsGrid";
import { AnalyticsFooter } from "./AnalyticsFooter";
import { TimeRangeOption } from '@/components/AnalyticsScreen/RangoTiempo';

export const AnalyticsContainer = () => {
  const [globalRange, setGlobalRange] = useState<TimeRangeOption>('30d');
  const macAddress = '24:0A:C4:00:01:10';

  return (
    <div className="min-h-screen bg-bg-main flex flex-col">
      <Navbar />
      <main className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full pb-10">
        <AnalyticsHeader />
        <AnalyticsTimeRange currentRange={globalRange} onRangeChange={setGlobalRange} />
        <AnalyticsGrid macAddress={macAddress} rango={globalRange} />
      </main>
    </div>
  );
};
