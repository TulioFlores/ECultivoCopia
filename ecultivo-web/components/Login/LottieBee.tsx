'use client';

import { useEffect, useRef } from 'react';

// Interfaz que define las propiedades que recibe el componente de la abeja
interface LottieBeeProps {
  className?: string;          // Clases CSS opcionales para dar estilo al contenedor
  isSerious?: boolean;         // Si está enfocando el correo (Activa cara seria)
  isSleeping?: boolean;        // Si está enfocando la contraseña (Se va a dormir)
  isPeeking?: boolean;         // Si se activa "Ver contraseña" (Abre un ojo a medias)
}

export default function LottieBee({ className, isSerious = false, isSleeping = false, isPeeking = false }: LottieBeeProps) {
  const lottieRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<any>(null);

  // Solo necesitamos el segmento normal
  const SEGMENTS = {
    NORMAL: [0, 40]
  };

  // Cargamos la animación y la forzamos a reproducir siempre el bucle NORMAL (0-40).
  // No respondemos a props de interacción.
  useEffect(() => {
    if (typeof window === "undefined" || !(window as any).lottie || !lottieRef.current) return;

    const anim = (window as any).lottie.loadAnimation({
      container: lottieRef.current,
      renderer: "svg",
      loop: true,
      autoplay: true,
      path: "/animations/abeja/beeanimation.json",
    });

    animRef.current = anim;

    const onLoaded = () => {
      try {
        anim.loop = true;
        anim.playSegments(SEGMENTS.NORMAL, true);
      } catch (e) {
        // ignore
      }
    };

    anim.addEventListener('DOMLoaded', onLoaded);

    return () => {
      anim.removeEventListener('DOMLoaded', onLoaded);
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={lottieRef}
      className={className}
      style={{ background: "transparent", width: '100%', height: '100%' }}
    />
  );
}