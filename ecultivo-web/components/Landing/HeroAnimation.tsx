"use client";

import { useRef } from 'react';
import { BackgroundSequence } from './BackgroundSecuence';
import { CardsLayer } from './CardLayer';
import { stepsData } from '@/utils/data';

export const HeroAnimation = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ctaIndex = stepsData.findIndex((s) => s.isCTA);
  const currentStep = ctaIndex >= 0 ? ctaIndex : 0;

  return (
    <div
      id="hero"
      ref={containerRef}
      className="relative w-full h-[600px] md:h-screen overflow-hidden"
      style={{ background: "linear-gradient(to bottom, #c7cbce 0%, #cfd3d6 50%, #eeeff1 100%)" }}
    >
      {/* 
        Comentado por cambio a video:
        <BackgroundSequence /> 
      */}

      {/* Nuevo Video de Fondo desplazado a la derecha */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0 lg:translate-x-[20%] xl:translate-x-[15%] transition-transform duration-1000 lg:[mask-image:linear-gradient(to_right,transparent_0%,black_20%,black_100%)] lg:[WebkitMaskImage:linear-gradient(to_right,transparent_0%,black_20%,black_100%)]"
      >
        <source src="/video_hero.mp4" type="video/mp4" />
        Tu navegador no soporta videos.
      </video>


      {/* Capa de oscurecimiento para legibilidad (Opcional, similar a la que tenía BackgroundSequence) */}
      <div className="absolute inset-0 z-10 bg-black/40 pointer-events-none" />

      <CardsLayer currentStep={currentStep} />
    </div>
  );
};
