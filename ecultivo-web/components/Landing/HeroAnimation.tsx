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
      className="relative w-full flex flex-col md:block min-h-dvh md:min-h-0 md:h-screen overflow-hidden"
      style={{ background: "#03251a" }}
    >
      {/* En móvil el video ocupa el 55% del viewport; el texto puede crecer si lo necesita. */}
      <div className="relative w-full h-[55dvh] shrink-0 md:h-auto md:absolute md:inset-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center z-0 brightness-[1.16] contrast-[1.04] lg:translate-x-[20%] xl:translate-x-[15%] transition-transform duration-1000"
        >
          <source src="/video_hero.mp4" type="video/mp4" />
          Tu navegador no soporta videos.
        </video>

        {/* Gradiente inferior: video se disuelve al fondo sólido */}
        <div
          className="absolute bottom-0 left-0 right-0 h-24 z-10 pointer-events-none md:hidden"
          style={{ background: "linear-gradient(to bottom, transparent, #03251a)" }}
        />

        {/* Desktop: gradiente lateral para legibilidad */}
        <div className="absolute inset-0 z-10 hidden md:block bg-[linear-gradient(90deg,rgba(5,25,18,.96)_0%,rgba(7,31,22,.78)_30%,rgba(8,42,28,.34)_52%,rgba(8,42,28,.04)_78%,rgba(8,42,28,.12)_100%)] pointer-events-none" />
        <div className="absolute inset-0 z-10 hidden md:block bg-[linear-gradient(0deg,rgba(5,25,18,.32)_0%,transparent_24%,transparent_82%,rgba(5,25,18,.18)_100%)] pointer-events-none" />
      </div>

      {/* MOBILE: Texto en bloque sólido debajo del video */}
      {/* DESKTOP: Texto overlay sobre el video (absolute inset-0) */}
      <CardsLayer currentStep={currentStep} />
    </div>
  );
};
