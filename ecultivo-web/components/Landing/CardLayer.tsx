"use client";

import { useRef } from 'react';
import Link from 'next/link';
import { stepsData } from '@/utils/data';

interface CardsLayerProps {
  currentStep: number;
}

export const CardsLayer = ({ currentStep }: CardsLayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ctaStep = stepsData.find((s) => s.isCTA);

  return (
    <>
      {/* MOBILE: Bloque sólido debajo del video */}
      {ctaStep && (
        <div
          ref={containerRef}
          className="md:hidden w-full min-h-[45dvh] flex-1 flex flex-col items-center justify-center px-7 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center"
          style={{ background: "#03251a" }}
        >
          <p className="text-[10px] font-sans font-bold tracking-[0.28em] text-[#e8b800] uppercase mb-2">
            ECOSISTEMA IoT + IA
          </p>
          <h2 className="text-[2rem] font-serif font-normal text-[#f0f5f0] tracking-tight mb-2 leading-[.95] max-w-sm">
            {ctaStep.title}
          </h2>
          <p className="text-[#c8d8c2] text-sm font-sans font-normal mb-5 max-w-sm leading-relaxed">
            {ctaStep.desc}
          </p>
          <Link href="/comprar" className="w-full bg-[#e8b800] hover:bg-[#f4cf3f] text-[#1a3a2a] font-sans font-bold py-3.5 px-8 rounded-full transition-all duration-300 tracking-wider text-xs uppercase shadow-lg">
            Adquirir Sistema
          </Link>
        </div>
      )}

      {/* DESKTOP: Overlay sobre el video (sin cambios) */}
      <div className="hidden md:flex absolute inset-0 flex-col items-start justify-center p-20 z-10 pointer-events-none">
        {ctaStep && (
          <div className="absolute max-w-3xl pointer-events-auto" style={{ zIndex: 20 }}>
            <p className="text-sm font-sans font-bold tracking-[0.28em] text-[#e8b800] uppercase mb-5">
              ECOSISTEMA IoT + IA
            </p>
            <h2 className="text-8xl font-serif font-normal text-[#f0f5f0] tracking-tight mb-5 drop-shadow-lg leading-[.92] max-w-4xl">
              {ctaStep.title}
            </h2>
            <p className="text-[#e8f0e5] text-2xl font-sans font-normal mb-10 max-w-2xl drop-shadow-md leading-relaxed">
              {ctaStep.desc}
            </p>
            <Link href="/comprar" className="bg-[#e8b800] border border-[#e8b800] hover:bg-[#f4cf3f] text-[#1a3a2a] font-sans font-bold py-4 px-10 rounded-full transition-all duration-300 tracking-wider text-sm uppercase shadow-lg">
              Adquirir Sistema
            </Link>
          </div>
        )}
      </div>
    </>
  );
};
