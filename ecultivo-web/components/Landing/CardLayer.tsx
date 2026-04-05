"use client";

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { stepsData } from '@/utils/data';

gsap.registerPlugin(useGSAP);

interface CardsLayerProps {
  currentStep: number;
}

export const CardsLayer = ({ currentStep }: CardsLayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(() => {
    // Primero ocultamos todos
    gsap.to(textRefs.current, { 
      opacity: 0, 
      y: -20, 
      duration: 0.3, 
      stagger: 0,
      overwrite: "auto"
    });

    // Luego mostramos solo el actual
    gsap.to(textRefs.current[currentStep], { 
      opacity: 1, 
      y: 0, 
      duration: 0.5, 
      delay: 0.3 
    });
  }, { scope: containerRef, dependencies: [currentStep] });

  return (
    <div ref={containerRef} className="absolute inset-0 flex flex-col items-start justify-center p-10 md:p-20 z-10 pointer-events-none">
      
      {/* Indicadores laterales tipo "dots" opcionales para guiar al usuario mientras hace scroll */}
      <div className="absolute right-10 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-30">
        {stepsData.map((_, i) => (
          <div 
            key={i} 
            className={`w-2 h-2 rounded-full transition-all duration-500 ${currentStep === i ? 'bg-white scale-[1.7] opacity-100' : 'bg-white/30 opacity-70'}`} 
          />
        ))}
      </div>

      {stepsData.map((step, index) => (
        <div 
          key={index}
          ref={(el) => { textRefs.current[index] = el; }} 
          className="opacity-0 translate-y-8 absolute max-w-3xl pointer-events-auto"
          style={{ zIndex: currentStep === index ? 20 : 0 }}
        >
          <h2 className="text-5xl md:text-7xl font-sans font-bold text-white tracking-wide mb-4 drop-shadow-lg leading-tight">
            {step.title}
          </h2>
          <p className="text-white/80 text-xl md:text-2xl font-sans font-medium mb-10 max-w-2xl drop-shadow-md">
            {step.desc}
          </p>
          
          {step.isCTA && (
            <button className="bg-transparent border border-white hover:bg-white hover:text-black text-white font-sans font-semibold py-4 px-10 rounded-full transition-all duration-300 tracking-wider text-sm uppercase shadow-lg">
              Adquirir Sistema
            </button>
          )}
        </div>
      ))}
    </div>
  );
};