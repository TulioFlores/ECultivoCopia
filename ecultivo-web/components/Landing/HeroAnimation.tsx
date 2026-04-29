<<<<<<< HEAD
"use client";

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { BackgroundSequence } from './BackgroundSecuence';
import { CardsLayer } from './CardLayer';
import { stepsData } from '@/utils/data';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const HeroAnimation = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = useState(0);

  useGSAP(() => {
    // Creamos el ScrollTrigger que controlará el paso de las tarjetas
    ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      // Asignamos 800px de scroll por cada tarjeta para que el usuario tenga buen espacio de lectura
      end: `+=${stepsData.length * 800}`,
      pin: true, // Fija toda la sección en la pantalla
      onUpdate: (self) => {
        // self.progress va de 0.0 (inicio) a 1.0 (final).
        // Lo multiplicamos por el índice máximo para saber en qué tarjeta estamos.
        let step = Math.round(self.progress * (stepsData.length - 1));

        // Medida de seguridad para no salirnos de los límites del arreglo
        if (step < 0) step = 0;
        if (step >= stepsData.length) step = stepsData.length - 1;

        // Actualizamos el estado, lo cual disparará la animación en CardsLayer
        setCurrentStep(step);
      }
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, { scope: containerRef });

  return (
    <div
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
=======
"use client";

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { BackgroundSequence } from './BackgroundSecuence';
import { CardsLayer } from './CardLayer';
import { stepsData } from '@/utils/data';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const HeroAnimation = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = useState(0);

  useGSAP(() => {
    // Creamos el ScrollTrigger que controlará el paso de las tarjetas
    ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      // Asignamos 800px de scroll por cada tarjeta para que el usuario tenga buen espacio de lectura
      end: `+=${stepsData.length * 800}`,
      pin: true, // Fija toda la sección en la pantalla
      onUpdate: (self) => {
        // self.progress va de 0.0 (inicio) a 1.0 (final).
        // Lo multiplicamos por el índice máximo para saber en qué tarjeta estamos.
        let step = Math.round(self.progress * (stepsData.length - 1));

        // Medida de seguridad para no salirnos de los límites del arreglo
        if (step < 0) step = 0;
        if (step >= stepsData.length) step = stepsData.length - 1;

        // Actualizamos el estado, lo cual disparará la animación en CardsLayer
        setCurrentStep(step);
      }
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, { scope: containerRef });

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden"
      style={{ background: "linear-gradient(to bottom, #c7cbce 0%, #cfd3d6 50%, #eeeff1 100%)" }}
    >
      <BackgroundSequence />
      <CardsLayer currentStep={currentStep} />
    </div>
  );
};
>>>>>>> guillermo-rama2
