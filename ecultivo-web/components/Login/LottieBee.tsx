'use client';

import { useEffect, useRef } from 'react';
import { MotionValue } from 'framer-motion';

interface LottieBeeProps {
  className?: string;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  isSerious?: boolean;
}

export default function LottieBee({ className, mouseX, mouseY, isSerious = false }: LottieBeeProps) {
  const lottieRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<any>(null);
  const prevIsSeriousRef = useRef(isSerious);
  const unsubscribeXRef = useRef<(() => void) | null>(null);
  const unsubscribeYRef = useRef<(() => void) | null>(null);

  const setupTracking = () => {
    if (!animationRef.current) return;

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

    // Clean up previous subscriptions
    if (unsubscribeXRef.current) unsubscribeXRef.current();
    if (unsubscribeYRef.current) unsubscribeYRef.current();

    // Subscribe to motion value changes for zero-lag tracking
    unsubscribeXRef.current = mouseX.on("change", updatePupils);
    unsubscribeYRef.current = mouseY.on("change", updatePupils);
  };

  // Effect to load/reload animation based on isSerious state
  useEffect(() => {
    const loadNormal = () => {
      animationRef.current = window.lottie.loadAnimation({
        container: lottieRef.current!,
        renderer: "svg",
        loop: true,
        autoplay: true,
        path: "/animations/abeja/normal.json",
      });
      animationRef.current.addEventListener('data_ready', setupTracking);
    };

    const loadSerious = () => {
      animationRef.current = window.lottie.loadAnimation({
        container: lottieRef.current!,
        renderer: "svg",
        loop: true,
        autoplay: true,
        path: "/animations/abeja/seriaAleteo.json",
      });
      animationRef.current.addEventListener('data_ready', setupTracking);
    };

    const loadTransition = (reverse: boolean) => {
      const transitionAnimation = window.lottie.loadAnimation({
        container: lottieRef.current!,
        renderer: "svg",
        loop: false,
        autoplay: false,
        path: "/animations/abeja/normalToSeria.json",
      });

      transitionAnimation.addEventListener('data_ready', () => {
        if (reverse) {
          transitionAnimation.setDirection(-1);
          // Start at the last frame to play backward
          transitionAnimation.goToAndPlay(transitionAnimation.totalFrames - 1, true);
        } else {
          transitionAnimation.setDirection(1);
          transitionAnimation.play();
        }
      });

      transitionAnimation.addEventListener('complete', () => {
        transitionAnimation.destroy();
        if (isSerious) {
          loadSerious();
        } else {
          loadNormal();
        }
      });
    };

    if (typeof window === "undefined" || !window.lottie || !lottieRef.current) return;

    if (animationRef.current) {
      animationRef.current.destroy();
      animationRef.current = null;
    }

    if (isSerious && !prevIsSeriousRef.current) {
      loadTransition(false); // Play forward
    } else if (!isSerious && prevIsSeriousRef.current) {
      loadTransition(true); // Play backward
    } else if (isSerious) {
      loadSerious();
    } else {
      loadNormal();
    }

    prevIsSeriousRef.current = isSerious;

    return () => {
      if (unsubscribeXRef.current) unsubscribeXRef.current();
      if (unsubscribeYRef.current) unsubscribeYRef.current();
      if (animationRef.current) {
        animationRef.current.destroy();
        animationRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSerious]);

  return (
    <div
      ref={lottieRef}
      className={className}
      style={{ background: "transparent" }}
    />
  );
}
