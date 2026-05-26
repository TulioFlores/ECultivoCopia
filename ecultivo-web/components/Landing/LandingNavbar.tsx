"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { stepsData } from "@/utils/data";

// 1. Añadimos la interfaz para recibir props
interface NavbarProps {
  forceLight?: boolean;
  hideLandingLinks?: boolean;
}

export default function Navbar({ forceLight = false, hideLandingLinks = false }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [isInHero, setIsInHero] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Si ya forzamos el modo claro, no necesitamos calcular el anclaje del Hero
      if (!forceLight && stepsData) {
        const pinDistance = stepsData.length * 800;
        const hero = document.getElementById('hero');
        const isAfterHero = hero ? hero.getBoundingClientRect().bottom <= 80 : false;
        setIsPastHero(prev => prev || isAfterHero || window.scrollY > (pinDistance + window.innerHeight - 80));
      }
    };

    handleScroll();
    requestAnimationFrame(handleScroll);
    const hashScrollCheck = window.setTimeout(handleScroll, 250);
    window.addEventListener("scroll", handleScroll);
    // Además, observamos la sección "como-funciona" para activar el modo claro
    let observer: IntersectionObserver | null = null;
    let heroObserver: IntersectionObserver | null = null;
    try {
      const target = document.getElementById('como-funciona');
      if (target && !forceLight) {
        observer = new IntersectionObserver((entries) => {
          const e = entries[0];
          // Cuando la sección entra en el viewport, activamos el modo claro y lo mantenemos
          if (e.isIntersecting) setIsPastHero(true);
        }, { threshold: 0.2 });
        observer.observe(target);
      }
    } catch {
      // ignore (SSR safety)
    }
    // Observamos también el Hero para saber si está visible y así respetar el diseño distinto del Hero
    try {
      const hero = document.getElementById('hero');
      if (hero) {
        heroObserver = new IntersectionObserver((entries) => {
          const e = entries[0];
          setIsInHero(e.isIntersecting);
        }, { threshold: 0.2 });
        heroObserver.observe(hero);
      }
    } catch {}

    return () => {
      window.clearTimeout(hashScrollCheck);
      window.removeEventListener("scroll", handleScroll);
      try {
        if (observer) observer.disconnect();
        if (heroObserver) heroObserver.disconnect();
      } catch {}
    };
  }, [forceLight]);

  // 2. CONDICIONAL CLAVE: Activa el modo claro si pasamos el Hero O si la prop forceLight es true
  // Si estamos en el Hero, forzamos el diseño oscuro/transparente; solo usamos modo claro
  // si hemos pasado el Hero (isPastHero) y no estamos dentro del Hero (isInHero === false)
  const isLightMode = forceLight || (isPastHero && !isInHero);

  // Clases condicionales usando isLightMode en lugar de isPastHero
  const headerBg = isLightMode
    ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-200"
    : "bg-transparent";

  const textColor = isLightMode ? "text-gray-900" : "text-white";
  const hoverBg = isLightMode ? "hover:bg-gray-100" : "hover:bg-white/20";

  const pillBase = isLightMode
    ? "bg-transparent border-transparent"
    : `backdrop-blur-md border border-white/10 shadow-lg ${isScrolled ? "bg-gray/30" : "bg-gray/30"}`;

  const fontWeight = isLightMode ? "font-bold" : "font-normal";

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 md:px-8 ${headerBg} py-1.5`}>

      {/* 1. MÓVIL (Y Tablet) */}
      <div className={`flex items-center md:hidden px-4 ${isLightMode ? "py-1.5" : "py-2.5"} rounded-[100px] transition-all duration-300 ${pillBase}`}>
        <div className="flex-none">
          <button
            className={`${textColor} p-1`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Alternar menú"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div className="flex-1 flex justify-center items-center">
          <Link href="/" className={`flex items-center gap-2 ${textColor}`}>
            <Image
              src={isLightMode ? "/logo_ecultivo.svg" : "/logo_ecultivo_bw.svg"}
              alt="Logo ECultivo"
              width={28}
              height={28}
              className={`transition-all duration-500 ${isLightMode ? "object-contain" : "brightness-0 invert"}`}
            />
            <span className="font-extrabold text-lg tracking-tighter uppercase">ECULTIVO</span>
          </Link>
        </div>

        <div className="flex-none w-10" />
      </div>

      {/* 2. ESCRITORIO */}
      <div className={`hidden md:flex flex-row items-center justify-between w-full max-w-[1400px] mx-auto transition-transform duration-300 ${(isScrolled && !isLightMode) ? "scale-[0.99]" : "scale-100"}`}>

        {/* LOGO */}
        <div className="flex-1 flex justify-start">
          <Link href="/" className={`flex items-center gap-2 ${textColor}`}>
            <Image
              src="/logo_ecultivo.svg"
              alt="Logo ECultivo"
              width={36}
              height={36}
              className={`transition-all duration-500 ${isLightMode ? "object-contain" : "brightness-0 invert"}`}
            />
            <span className={`font-extrabold text-2xl tracking-tighter uppercase transition-all duration-300 ${!isLightMode ? "drop-shadow-md" : ""}`}>
              ECULTIVO
            </span>
          </Link>
        </div>

        {/* ENLACES */}
        <nav className={`flex items-center justify-center gap-1 lg:gap-3 px-6 py-1 rounded-[100px] transition-all duration-300 ${pillBase}`}>
          {!hideLandingLinks && (
            <>
              <Link href="/#como-funciona" className={`${textColor} ${fontWeight} text-[13px] tracking-widest uppercase px-4 py-1.5 rounded-xl ${hoverBg} transition-colors shrink-0`}>
                Como funciona
              </Link>
              <Link href="/#diseños" className={`${textColor} ${fontWeight} text-[13px] tracking-widest uppercase px-4 py-1.5 rounded-xl ${hoverBg} transition-colors shrink-0`}>
                Diseños
              </Link>
            </>
          )}
          <Link href="/login" className={`${textColor} ${fontWeight} text-[13px] tracking-widest uppercase px-4 py-1.5 rounded-xl ${hoverBg} transition-colors shrink-0`}>
            INICIAR SESIÓN
          </Link>
          <Link href="/signup" className={`${textColor} ${fontWeight} text-[13px] tracking-widest uppercase px-4 py-1.5 rounded-xl ${hoverBg} transition-colors flex items-center gap-1.5 shrink-0`}>
            REGISTRARSE
          </Link>
        </nav>

        {/* IDIOMA */}
        <div className="flex-1 flex justify-end">
        </div>

      </div>

      {/* 3. MENÚ MÓVIL DESPLEGABLE */}
      <div className={`md:hidden absolute top-[110%] left-4 right-4 border rounded-[2rem] p-6 flex flex-col gap-2 transition-all duration-300 origin-top ${isLightMode ? "bg-white border-gray-200 text-gray-900 shadow-xl" : "bg-black/80 backdrop-blur-xl border-white/10 text-white shadow-2xl"} ${isMenuOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-50 pointer-events-none"}`}>
        {!hideLandingLinks && (
          <>
            <Link href="/#nosotros" className={`${fontWeight} text-sm tracking-widest uppercase text-center py-4 border-b ${isLightMode ? "border-gray-100" : "border-white/10"}`} onClick={() => setIsMenuOpen(false)}>
              Como funciona
            </Link>
            <Link href="/#servicios" className={`${fontWeight} text-sm tracking-widest uppercase text-center py-4 border-b ${isLightMode ? "border-gray-100" : "border-white/10"}`} onClick={() => setIsMenuOpen(false)}>
              Servicios
            </Link>
          </>
        )}
        <Link href="/login" className={`${fontWeight} text-sm tracking-widest uppercase text-center py-4 border-b ${isLightMode ? "border-gray-100" : "border-white/10"}`} onClick={() => setIsMenuOpen(false)}>
          Iniciar sesión
        </Link>
        <Link href="/registro" className={`${isLightMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"} font-extrabold text-sm tracking-widest uppercase text-center py-4 rounded-full mt-4`} onClick={() => setIsMenuOpen(false)}>
          Registrarse
        </Link>
      </div>

    </header>
  );
}
