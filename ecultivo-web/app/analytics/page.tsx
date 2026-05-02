"use client";

import { Suspense } from 'react';
import { AnalyticsContainer } from '@/components/AnalyticsScreen/AnalyticsContainer';

export default function AnalyticsScreen() {
  return (
    <Suspense fallback={null}>
      <AnalyticsContainer />
    </Suspense>
  );
}