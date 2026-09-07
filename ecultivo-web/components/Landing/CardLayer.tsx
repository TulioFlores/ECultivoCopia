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
          <p className="text-xs md:text-sm font-sans font-bold tracking-[0.28em] text-[#e8b800] uppercase mb-5">ECOSISTEMA IoT + IA</p>
          <h2 className="text-6xl md:text-8xl font-serif font-normal text-[#f0f5f0] tracking-tight mb-5 drop-shadow-lg leading-[.92] max-w-4xl">
            {ctaStep.title}
          </h2>
          <p className="text-[#e8f0e5] text-lg md:text-2xl font-sans font-normal mb-10 max-w-2xl drop-shadow-md leading-relaxed">
            {ctaStep.desc}
          </p>

          <button className="bg-[#e8b800] border border-[#e8b800] hover:bg-[#f4cf3f] text-[#1a3a2a] font-sans font-bold py-4 px-10 rounded-full transition-all duration-300 tracking-wider text-sm uppercase shadow-lg">
            Adquirir Sistema
          </button>
        </div>
      )}
    </div>
  );
};
