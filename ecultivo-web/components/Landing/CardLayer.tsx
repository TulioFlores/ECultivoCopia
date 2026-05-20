"use client";

import { useRef } from 'react';
import { stepsData } from '@/utils/data';

interface CardsLayerProps {
  currentStep: number;
}

export const CardsLayer = ({ currentStep }: CardsLayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ctaStep = stepsData.find((s) => s.isCTA);

  return (
    <div ref={containerRef} className="absolute inset-0 flex flex-col items-start justify-center p-10 md:p-20 z-10 pointer-events-none">
      {ctaStep && (
        <div className="absolute max-w-3xl pointer-events-auto" style={{ zIndex: 20 }}>
          <h2 className="text-5xl md:text-7xl font-sans font-bold text-white tracking-wide mb-4 drop-shadow-lg leading-tight">
            {ctaStep.title}
          </h2>
          <p className="text-white/80 text-xl md:text-2xl font-sans font-medium mb-10 max-w-2xl drop-shadow-md">
            {ctaStep.desc}
          </p>

          <button className="bg-transparent border border-white hover:bg-white hover:text-black text-white font-sans font-semibold py-4 px-10 rounded-full transition-all duration-300 tracking-wider text-sm uppercase shadow-lg">
            Adquirir Sistema
          </button>
        </div>
      )}
    </div>
  );
};