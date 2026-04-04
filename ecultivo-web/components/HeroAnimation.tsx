"use client";

import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

// ==========================================
// 1. DATOS (Puedes moverlos a un archivo data.ts)
// ==========================================
const stepsData = [
  { title: "Microcontrolador ESP32", desc: "El cerebro del sistema. Procesa los datos en tiempo real y gestiona la conexión inalámbrica.", isCTA: false },
  { title: "Temperatura del Suelo", desc: "Monitorea el calor en la zona radicular para optimizar el crecimiento.", isCTA: false },
  { title: "Humedad del Suelo", desc: "Sensores capacitivos que te indican el momento exacto para regar.", isCTA: false },
  { title: "Humedad del Aire", desc: "Controla el ambiente foliar para prevenir la proliferación de hongos.", isCTA: false },
  { title: "Sensor de Gas", desc: "Detecta niveles anómalos de gases, garantizando la calidad del aire.", isCTA: false },
  { title: "Sensor de Lluvia", desc: "Registra precipitaciones para suspender el riego automático inteligentemente.", isCTA: false },
  { title: "Sensor de Luminosidad", desc: "Mide la radiación solar para asegurar la luz ideal para la fotosíntesis.", isCTA: false },
  { title: "¿Listo para el siguiente nivel?", desc: "Digitaliza tu cultivo hoy mismo y toma el control total desde tu dispositivo.", isCTA: true }
];

const totalImages = 146;
const imagePaths = Array.from({ length: totalImages }, (_, i) => {
  const paddedNum = String(i + 1).padStart(6, '0');
  return `/images/frame_${paddedNum}.webp`;
});

// ==========================================
// 2. COMPONENTE FONDO 3D (BackgroundSequence)
// ==========================================
const BackgroundSequence = ({ imagesLoaded }: { imagesLoaded: boolean }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useGSAP(() => {
    if (!imagesLoaded) return;
    const playhead = { frame: 0 };
    
    gsap.to(playhead, {
      frame: totalImages - 1,
      snap: "frame",
      duration: 6, 
      repeat: -1,  
      yoyo: true,  
      ease: "none", 
      onUpdate: () => {
        if (imgRef.current) imgRef.current.src = imagePaths[playhead.frame];
      }
    });
  }, { scope: containerRef, dependencies: [imagesLoaded] });

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full">
      <img
        ref={imgRef}
        src={imagePaths[0]}
        alt="Modelo 3D en rotación"
        className={`w-full h-full object-cover transition-opacity duration-1000 ${imagesLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
      {/* Capa oscura superpuesta */}
      <div className={`absolute inset-0 bg-black/10 transition-opacity duration-1000 ${imagesLoaded ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
};

// ==========================================
// 3. COMPONENTE CAPA DE TEXTO (InfoCardsLayer)
// ==========================================
const InfoCardsLayer = ({ currentStep, imagesLoaded }: { currentStep: number, imagesLoaded: boolean }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(() => {
    if (!imagesLoaded) return;

    gsap.to(textRefs.current, { 
      opacity: 0, 
      y: -20, 
      duration: 0.3, 
      stagger: 0,
      overwrite: "auto"
    });

    gsap.to(textRefs.current[currentStep], { 
      opacity: 1, 
      y: 0, 
      duration: 0.5, 
      delay: 0.3 
    });
  }, { scope: containerRef, dependencies: [currentStep, imagesLoaded] });

  return (
    <div ref={containerRef} className="absolute inset-0 flex flex-col items-start justify-center p-10 md:p-20 z-10 pointer-events-none">
      {stepsData.map((step, index) => (
        <div 
          key={index}
          ref={(el) => { textRefs.current[index] = el; }} 
          className="opacity-0 translate-y-8 absolute max-w-md bg-white/70 backdrop-blur-md p-6 rounded-2xl border border-white/50 shadow-xl pointer-events-auto"
          style={{ zIndex: currentStep === index ? 20 : 0 }}
        >
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">{step.title}</h2>
          <p className="text-gray-800 text-base md:text-lg font-medium mb-4">{step.desc}</p>
          
          {step.isCTA && (
            <button className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md">
              Adquirir Sistema
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

// ==========================================
// 4. COMPONENTE CONTROLES (NavigationControls)
// ==========================================
interface NavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onGoToStep: (step: number) => void;
}

const NavigationControls = ({ currentStep, totalSteps, onNext, onPrev, onGoToStep }: NavigationProps) => {
  return (
    <div className="absolute bottom-10 left-0 w-full flex justify-between items-center px-10 md:px-20 z-30 pointer-events-none">
      <button 
        onClick={onPrev}
        disabled={currentStep === 0}
        className={`pointer-events-auto flex items-center justify-center p-4 rounded-full bg-white/80 backdrop-blur-md border border-white/50 shadow-lg transition-all duration-300 ${currentStep === 0 ? 'opacity-0 cursor-default' : 'opacity-100 hover:bg-white hover:scale-105'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-900">
          <path d="m15 18-6-6 6-6"/>
        </svg>
      </button>

      <div className="flex gap-2 pointer-events-auto">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <button 
            key={i} 
            onClick={() => onGoToStep(i)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${currentStep === i ? 'bg-gray-900 scale-125' : 'bg-gray-400 hover:bg-gray-600'}`}
          />
        ))}
      </div>

      <button 
        onClick={onNext}
        disabled={currentStep === totalSteps - 1}
        className={`pointer-events-auto flex items-center justify-center p-4 rounded-full bg-gray-900 shadow-lg transition-all duration-300 ${currentStep === totalSteps - 1 ? 'opacity-0 cursor-default' : 'opacity-100 hover:bg-gray-800 hover:scale-105'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
          <path d="m9 18 6-6-6-6"/>
        </svg>
      </button>
    </div>
  );
};

// ==========================================
// 5. COMPONENTE PRINCIPAL (Orquestador)
// ==========================================
export const HeroAnimation = () => {
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // Precarga de imágenes
  useEffect(() => {
    let loadedCount = 0;
    imagePaths.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === totalImages) setImagesLoaded(true);
      };
    });
  }, []);

  return (
    <div 
      className="relative w-full h-screen flex justify-center items-center overflow-hidden"
      style={{ background: "linear-gradient(to bottom, #c7cbce 0%, #cfd3d6 50%, #eeeff1 100%)" }}
    >
      {!imagesLoaded && (
        <div className="absolute text-gray-900 font-bold z-50">
          Cargando modelo interactivo...
        </div>
      )}

      {/* Capa de Fondo (Aislada con su propia animación) */}
      <BackgroundSequence imagesLoaded={imagesLoaded} />

      {/* Capa de Información (Escucha los cambios de currentStep) */}
      <InfoCardsLayer currentStep={currentStep} imagesLoaded={imagesLoaded} />

      {/* Controles de Navegación (Solo se muestran cuando carga el modelo) */}
      {imagesLoaded && (
        <NavigationControls 
          currentStep={currentStep} 
          totalSteps={stepsData.length}
          onNext={() => setCurrentStep(prev => prev + 1)}
          onPrev={() => setCurrentStep(prev => prev - 1)}
          onGoToStep={setCurrentStep}
        />
      )}
    </div>
  );
};