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
  dispositivoId: string;
  rango: TimeRangeOption;
}

export const AnalyticsGrid = ({ dispositivoId, rango }: AnalyticsGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <MoistureCard dispositivoId={dispositivoId} rango={rango} />
      <SoilTemp dispositivoId={dispositivoId} rango={rango} />
      <Luminosidad dispositivoId={dispositivoId} rango={rango} />
      <HumAire dispositivoId={dispositivoId} rango={rango} />
      <AirTemp dispositivoId={dispositivoId} rango={rango} />
      <RainDetection dispositivoId={dispositivoId} rango={rango} />
      <GasQuality dispositivoId={dispositivoId} rango={rango} />
      <ConductividadCard dispositivoId={dispositivoId} rango={rango} />
      <SalinidadCard dispositivoId={dispositivoId} rango={rango} />
      
      {/* Sensores Químicos del Suelo */}
      <SoilChemicalCard 
        dispositivoId={dispositivoId} 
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
        dispositivoId={dispositivoId} 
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
        dispositivoId={dispositivoId} 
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
        dispositivoId={dispositivoId} 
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
