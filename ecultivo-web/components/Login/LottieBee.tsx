'use client';

import { useEffect, useRef } from 'react';
import { MotionValue } from 'framer-motion';

interface LottieBeeProps {
  className?: string;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

export default function LottieBee({ className, mouseX, mouseY }: LottieBeeProps) {
  const lottieRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<any>(null);

  useEffect(() => {
    const loadAnimation = () => {
      if (typeof window !== "undefined" && window.lottie && lottieRef.current) {
        animationRef.current = window.lottie.loadAnimation({
          container: lottieRef.current,
          renderer: "svg",
          loop: true,
          autoplay: true,
          path: "/animations/abeja/data.json",
        });

        // Function to update pupil and eye shine position directly in the DOM for zero lag
        const updatePupils = () => {
          if (!animationRef.current?.renderer?.elements) return;
          
          const elements = animationRef.current.renderer.elements;

          const tx = mouseX.get() * 0.45;
          const ty = mouseY.get() * 0.35;

          // Move pupils
          const pupilLayer = elements.find((el: any) => el.data && el.data.nm === "pupilas");
          if (pupilLayer && pupilLayer.layerElement) {
            pupilLayer.layerElement.style.transform = `translate(${tx}px, ${ty}px)`;
            pupilLayer.layerElement.style.transition = 'none';
          }

          // Move eye shine (brilloojos) at the same rate
          const brilloLayer = elements.find((el: any) => el.data && el.data.nm === "brilloojos");
          if (brilloLayer && brilloLayer.layerElement) {
            brilloLayer.layerElement.style.transform = `translate(${tx}px, ${ty}px)`;
            brilloLayer.layerElement.style.transition = 'none';
          }
        };

        // Subscribe to motion value changes
        const unsubscribeX = mouseX.on("change", updatePupils);
        const unsubscribeY = mouseY.on("change", updatePupils);

        return () => {
          animationRef.current?.destroy();
          unsubscribeX();
          unsubscribeY();
        };
      }
    };

    const cleanup = loadAnimation();
    return () => {
      if (cleanup) cleanup();
    };
  }, [mouseX, mouseY]);

  return (
    <div 
      ref={lottieRef} 
      className={className} 
      style={{ background: "transparent" }}
    />
  );
}
