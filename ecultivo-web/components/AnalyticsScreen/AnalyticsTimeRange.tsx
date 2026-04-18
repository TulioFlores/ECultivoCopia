"use client";

import React from 'react';
import { RangoTiempo, TimeRangeOption } from './RangoTiempo';

interface AnalyticsTimeRangeProps {
  currentRange: TimeRangeOption;
  onRangeChange: (range: TimeRangeOption) => void;
}

export const AnalyticsTimeRange = ({ currentRange, onRangeChange }: AnalyticsTimeRangeProps) => {
  return (
    <RangoTiempo
      currentRange={currentRange}
      onRangeChange={onRangeChange}
    />
  );
};
