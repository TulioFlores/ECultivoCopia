"use client";

import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const HeroAnimation = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  // Referencias para los textos
  const text1Ref = useRef<HTMLDivElement>(null);
  const text2Ref = useRef<HTMLDivElement>(null);
  const text3Ref = useRef<HTMLDivElement>(null);

  const [imagesLoaded, setImagesLoaded] = useState(false);

  const totalImages = 100;
  const imagePaths = Array.from({ length: totalImages }, (_, i) => {
    const paddedNum = String(i + 1).padStart(3, '0');
    return `/images/ezgif-frame-${paddedNum}.jpg`;
  });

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

  useGSAP(() => {
    if (!imagesLoaded) return;

    const playhead = { frame: 0 };

    // 1. Creamos la LÍNEA DE TIEMPO
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=3000",
        scrub: 1,
        pin: true,
      }
    });

    // 2. Agregamos la secuencia de imágenes
    tl.to(playhead, {
      frame: totalImages - 1,
      snap: "frame",
      ease: "none",
      duration: 100, 
      onUpdate: () => {
        if (imgRef.current) imgRef.current.src = imagePaths[playhead.frame];
      }
    }, 0);

    // 3. Sincronizamos los textos
    
    // TEXTO 1: Cerebro ESP32
    tl.to(text1Ref.current, { opacity: 1, y: -20, duration: 5 }, 10)
      .to(text1Ref.current, { opacity: 0, y: -40, duration: 5 }, 30);

    // TEXTO 2: Sensor de Humedad
    tl.to(text2Ref.current, { opacity: 1, y: -20, duration: 5 }, 40)
      .to(text2Ref.current, { opacity: 0, y: -40, duration: 5 }, 60);

    // TEXTO 3: Conexión WiFi
    tl.to(text3Ref.current, { opacity: 1, y: -20, duration: 5 }, 70);

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };

  }, { scope: containerRef, dependencies: [imagesLoaded] });

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-screen flex justify-center items-center overflow-hidden"
      style={{ 
        background: "linear-gradient(to bottom, #c7cbce 0%, #cfd3d6 50%, #eeeff1 100%)" 
      }}
    >
      
      {!imagesLoaded && (
        <div className="absolute text-brand-main font-bold z-50">
          Cargando modelo interactivo...
        </div>
      )}

      {/* Imagen de fondo */}
      <img
        ref={imgRef}
        src={imagePaths[0]}
        alt="Secuencia animada"
        className={`w-full max-w-2xl h-auto object-cover transition-opacity duration-500 ${imagesLoaded ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Capa de Textos (Flotando sobre la imagen) */}
      <div className="absolute inset-0 flex flex-col items-start justify-center p-10 md:p-20 pointer-events-none z-10">
        
        <div ref={text1Ref} className="opacity-0 translate-y-10 absolute max-w-sm">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Microcontrolador ESP32</h2>
          <p className="text-gray-700 text-lg">El cerebro del sistema. Procesa los datos en tiempo real y los envía directo a tu panel.</p>
        </div>

        <div ref={text2Ref} className="opacity-0 translate-y-10 absolute max-w-sm">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Humedad Precisa</h2>
          <p className="text-gray-700 text-lg">Sensores capacitivos que detectan las necesidades exactas de agua de tus cultivos.</p>
        </div>

        <div ref={text3Ref} className="opacity-0 translate-y-10 absolute max-w-sm">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Monitoreo 24/7</h2>
          <p className="text-gray-700 text-lg">Conexión en la nube para que nunca pierdas de vista tus plantas, estés donde estés.</p>
        </div>

      </div>
    </div>
  );
};