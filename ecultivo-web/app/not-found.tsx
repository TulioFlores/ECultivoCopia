"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import Navbar from "@/components/Landing/LandingNavbar";

export default function NotFound() {
  const lottieRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    const loadAnimation = async () => {
      const lottieModule = await import("lottie-web");
      const lottie = lottieModule.default as {
        loadAnimation: (options: {
          container: HTMLDivElement | null;
          renderer: "svg";
          loop: boolean;
          autoplay: boolean;
          path: string;
        }) => void;
      };

      if (!isMounted || !lottieRef.current) return;

      lottie.loadAnimation({
        container: lottieRef.current,
        renderer: "svg",
        loop: true,
        autoplay: true,
        path: "/animations/404.json",
      });
    };

    loadAnimation();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    // bg-bg-main aplica el fondo principal (tu gris clarito 50) asegurando que no pase de 100vh
    <main className="relative flex flex-col h-screen w-full bg-bg-main overflow-hidden">

      <Navbar forceLight={true} hideLandingLinks={true} />

      {/* Círculo decorativo usando tu verde de marca pero casi invisible (5% de opacidad) */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand-main opacity-5 rounded-full blur-3xl pointer-events-none" />

      {/* Contenedor central (ocupa el espacio restante) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">

        {/* El número 404 GIGANTE. 
            Usamos text-content-muted con opacidad al 10% para que sea una marca de agua 
            y respete si estás en tema claro u oscuro */}
        <h1 className="absolute text-[16rem] md:text-[24rem] font-black text-content-muted opacity-10 tracking-tighter select-none -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-[-2rem]">
          404
        </h1>

        {/* Animación Lottie Ampliada */}
        <div
          ref={lottieRef}
          className="w-full max-w-[320px] md:max-w-[480px] h-72 md:h-96 mb-6"
          style={{ background: "transparent" }}
        />

        {/* Textos conectados a tus variables semánticas */}
        <h2 className="text-4xl md:text-5xl font-extrabold text-content-main mb-4">
          La semilla no germinó
        </h2>

        <p className="text-lg md:text-xl text-content-muted max-w-lg mx-auto mb-10 leading-relaxed font-medium">
          Parece que el terreno de esta ruta está árido o la rama fue podada. Regresa a una zona segura para seguir cultivando.
        </p>

        {/* Botón CTA usando tu bg-brand-main y la clase de color de texto para tooltip (blanco/negro dinámico) */}
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full bg-brand-main px-10 py-4 text-base font-bold text-white shadow-lg transition-transform duration-300 hover:-translate-y-1 hover:opacity-90"
          style={{ color: "var(--theme-tooltip-text)" }}
        >
          Volver al huerto
        </Link>

      </div>
    </main>
  );
}
