"use client";

import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const totalImages = 218;
const imagePaths = Array.from({ length: totalImages }, (_, i) => {
  const paddedNum = String(i + 1).padStart(6, '0');
  return `/images/frame_${paddedNum}.webp`;
});

export const BackgroundSequence = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);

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

  // Bucle infinito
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
    <div ref={containerRef} className="absolute inset-0 w-full h-full z-0 pointer-events-none">
      {!imagesLoaded && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-900 font-bold z-50">
          Cargando modelo interactivo...
        </div>
      )}
      <img
        ref={imgRef}
        src={imagePaths[0]}
        alt="Modelo 3D en rotación"
        className={`w-full h-full object-cover transition-opacity duration-1000 ${imagesLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className={`absolute inset-0 bg-black/30 transition-opacity duration-1000 ${imagesLoaded ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
};