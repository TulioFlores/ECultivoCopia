'use client';

import { useEffect, useRef } from 'react';
import { MotionValue } from 'framer-motion';

interface LottieBeeProps {
  className?: string;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  isSerious?: boolean;
  isSleeping?: boolean;
}

export default function LottieBee({ className, mouseX, mouseY, isSerious = false, isSleeping = false }: LottieBeeProps) {
  const lottieRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<any>(null);
  const currentModeRef = useRef<string>('');
  const unsubscribeXRef = useRef<(() => void) | null>(null);
  const unsubscribeYRef = useRef<(() => void) | null>(null);

  // Frames mapeados (Asumiendo 30fps)
  // 4:10 -> 130
  // 5:04 -> 154
  // 7:03 -> 213 (Final aproximado según reporte)
  const SEGMENTS = {
    NORMAL: [0, 60],
    TRANSITION_N_TO_S: [60, 70],
    SERIOUS: [70, 130],
    TRANSITION_TO_SLEEP: [130, 154],
    SLEEPING_LOOP: [154, 213] 
  };

  useEffect(() => {
    if (typeof window === "undefined" || !(window as any).lottie || !lottieRef.current) return;

    const anim = (window as any).lottie.loadAnimation({
      container: lottieRef.current,
      renderer: "svg",
      loop: true,
      autoplay: false,
      path: "/animations/abeja/animacionCompleta.json",
    });

    animRef.current = anim;

    anim.addEventListener('DOMLoaded', () => {
      // Actualizar el frame final real del archivo
      SEGMENTS.SLEEPING_LOOP[1] = anim.totalFrames - 1;
      console.log(`🐝 Abeja lista. Total frames: ${anim.totalFrames} (Final en ${anim.totalFrames / anim.frameRate}s)`);
      
      updateAnimation();
    });

    return () => {
      anim.destroy();
      if (unsubscribeXRef.current) unsubscribeXRef.current();
      if (unsubscribeYRef.current) unsubscribeYRef.current();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateAnimation = () => {
    const anim = animRef.current;
    if (!anim) return;

    // Limpiar cualquier callback de finalización previo
    anim.onComplete = null;

    if (isSleeping) {
      if (currentModeRef.current !== 'sleeping') {
        currentModeRef.current = 'sleeping';
        anim.loop = false;
        anim.playSegments(SEGMENTS.TRANSITION_TO_SLEEP, true);
        anim.onComplete = () => {
          anim.onComplete = null;
          anim.loop = true;
          anim.playSegments(SEGMENTS.SLEEPING_LOOP, true);
        };
      }
    } else if (isSerious) {
      if (currentModeRef.current !== 'serious') {
        currentModeRef.current = 'serious';
        anim.loop = false;
        anim.playSegments(SEGMENTS.TRANSITION_N_TO_S, true);
        anim.onComplete = () => {
          anim.onComplete = null;
          anim.loop = true;
          anim.playSegments(SEGMENTS.SERIOUS, true);
        };
      }
    } else {
      if (currentModeRef.current !== 'normal') {
        const prevMode = currentModeRef.current;
        currentModeRef.current = 'normal';
        
        if (prevMode === 'serious') {
          // Transición de regreso: Seria -> Normal (Reversa explícita [70, 60])
          anim.loop = false;
          anim.setDirection(1); // Mantener dirección normal pero con frames invertidos
          anim.playSegments([SEGMENTS.TRANSITION_N_TO_S[1], SEGMENTS.TRANSITION_N_TO_S[0]], true);
          anim.onComplete = () => {
            anim.onComplete = null;
            anim.loop = true;
            anim.playSegments(SEGMENTS.NORMAL, true);
          };
        } else {
          anim.setDirection(1);
          anim.loop = true;
          anim.playSegments(SEGMENTS.NORMAL, true);
        }
      }
    }
  };

  // Escuchar cambios de estado externos
  useEffect(() => {
    updateAnimation();
    setupTracking();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSerious, isSleeping]);

  const setupTracking = () => {
    const anim = animRef.current;
    if (!anim || isSleeping) {
      if (unsubscribeXRef.current) unsubscribeXRef.current();
      if (unsubscribeYRef.current) unsubscribeYRef.current();
      return;
    }

    const updatePupils = () => {
      if (!anim.renderer?.elements || isSleeping) return;
      const elements = anim.renderer.elements;
      const tx = mouseX.get() * 0.45;
      const ty = mouseY.get() * 0.35;

      const pupilLayer = elements.find((el: any) => el && el.data && el.data.nm === "pupilas");
      if (pupilLayer && pupilLayer.layerElement) {
        pupilLayer.layerElement.style.transform = `translate(${tx}px, ${ty}px)`;
      }

      const brilloLayer = elements.find((el: any) => el && el.data && el.data.nm === "brilloojos");
      if (brilloLayer && brilloLayer.layerElement) {
        brilloLayer.layerElement.style.transform = `translate(${tx}px, ${ty}px)`;
      }
    };

    if (unsubscribeXRef.current) unsubscribeXRef.current();
    if (unsubscribeYRef.current) unsubscribeYRef.current();

    unsubscribeXRef.current = mouseX.on("change", updatePupils);
    unsubscribeYRef.current = mouseY.on("change", updatePupils);
    updatePupils();
  };

  return (
    <div
      ref={lottieRef}
      className={className}
      style={{ background: "transparent", width: '100%', height: '100%' }}
    />
  );
}