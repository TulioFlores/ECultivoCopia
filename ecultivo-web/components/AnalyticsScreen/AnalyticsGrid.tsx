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
import { SoilChemicalCard } from './SoilChemicalCard';
import { FlaskConical, Beaker, Microscope, CircleDot } from 'lucide-react';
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
      
      {/* Sensores Químicos del Suelo */}
      <SoilChemicalCard 
        macAddress={macAddress} 
        sensorCode="PH" 
        label="Nivel de pH" 
        unit="pH" 
        icon={FlaskConical} 
        socketProp="ph" 
        colorVar="var(--color-sensor-ph-icon)" 
        bgVar="bg-sensor-ph-bg" 
        iconColorVar="text-sensor-ph-icon"
        maxVal={14}
        stepVal={2}
        rango={rango}
      />
      <SoilChemicalCard 
        macAddress={macAddress} 
        sensorCode="NITROGENO" 
        label="Nitrógeno (N)" 
        unit="mg/kg" 
        icon={Beaker} 
        socketProp="nitrogeno" 
        colorVar="var(--color-sensor-n-icon)" 
        bgVar="bg-sensor-n-bg" 
        iconColorVar="text-sensor-n-icon"
        maxVal={100}
        stepVal={20}
        rango={rango}
      />
      <SoilChemicalCard 
        macAddress={macAddress} 
        sensorCode="FOSFORO" 
        label="Fósforo (P)" 
        unit="mg/kg" 
        icon={Microscope} 
        socketProp="fosforo" 
        colorVar="var(--color-sensor-p-icon)" 
        bgVar="bg-sensor-p-bg" 
        iconColorVar="text-sensor-p-icon"
        maxVal={100}
        stepVal={20}
        rango={rango}
      />
      <SoilChemicalCard 
        macAddress={macAddress} 
        sensorCode="POTASIO" 
        label="Potasio (K)" 
        unit="mg/kg" 
        icon={CircleDot} 
        socketProp="potasio" 
        colorVar="var(--color-sensor-k-icon)" 
        bgVar="bg-sensor-k-bg" 
        iconColorVar="text-sensor-k-icon"
        maxVal={250}
        stepVal={50}
        rango={rango}
      />
    </div>
  );
};
