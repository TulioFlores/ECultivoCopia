"use client";

import React from 'react';
import { MoistureCard } from './MoistureCard';
import { SoilTemp } from './SoilTemp';
import { Luminosidad } from './Luminosidad';
import { HumAire } from './HumAire';
import { AirTemp } from './AirTemp';
import { RainDetection } from './RainDetection';
import { GasQuality } from './GasQuality';
import { ConductividadCard } from './ConductividadCard';
import { SalinidadCard } from './SalinidadCard';
import { TimeRangeOption } from './RangoTiempo';

interface AnalyticsGridProps {
  macAddress: string;
  rango: TimeRangeOption;
}

export const AnalyticsGrid = ({ macAddress, rango }: AnalyticsGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <MoistureCard macAddress={macAddress} rango={rango} />
      <SoilTemp macAddress={macAddress} rango={rango} />
      <Luminosidad macAddress={macAddress} rango={rango} />
      <HumAire macAddress={macAddress} rango={rango} />
      <AirTemp macAddress={macAddress} rango={rango} />
      <RainDetection macAddress={macAddress} rango={rango} />
      <GasQuality macAddress={macAddress} rango={rango} />
      <ConductividadCard macAddress={macAddress} rango={rango} />
      <SalinidadCard macAddress={macAddress} rango={rango} />
    </div>
  );
};
