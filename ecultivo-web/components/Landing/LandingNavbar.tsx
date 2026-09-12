"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

// 1. Añadimos la interfaz para recibir props
interface NavbarProps {
  forceLight?: boolean;
  hideLandingLinks?: boolean;
}
export default function Navbar({ forceLight = false, hideLandingLinks = false }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

    };

    handleScroll();
    requestAnimationFrame(handleScroll);
    const hashScrollCheck = window.setTimeout(handleScroll, 250);
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.clearTimeout(hashScrollCheck);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [forceLight]);

  // 2. CONDICIONAL CLAVE: Activa el modo claro si pasamos el Hero O si la prop forceLight es true
  // Si estamos en el Hero, forzamos el diseño oscuro/transparente; solo usamos modo claro
  // si hemos pasado el Hero (isPastHero) y no estamos dentro del Hero (isInHero === false)
  // La landing mantiene una navegación oscura durante todo el recorrido.
  // Evita el salto visual a navbar blanca al salir del hero.
  const isLightMode = false;

  // Clases condicionales usando isLightMode en lugar de isPastHero
  const headerBg = "bg-transparent";

  const textColor = isLightMode ? "text-gray-900" : "text-white";

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-5 md:px-10 ${isScrolled ? "bg-[#1a3a2a]/90 backdrop-blur-sm" : headerBg} py-2 md:py-2.5`}>

      {/* 1. MÓVIL (Y Tablet) */}
      <div className="flex items-center md:hidden px-1 py-0.5">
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
            <span className="font-serif text-xl tracking-wide">ECultivo</span>
          </Link>
        </div>

        <div className="flex-none w-10" />
      </div>

      {/* 2. ESCRITORIO */}
      <div className="hidden md:flex flex-row items-center justify-between gap-8 w-full max-w-[1380px] mx-auto px-1">

        {/* LOGO */}
        <div className="flex-1 flex justify-start min-w-[220px]">
          <Link href="/" className={`flex items-center gap-2 ${textColor}`}>
            <Image
              src="/logo_ecultivo.svg"
              alt="Logo ECultivo"
              width={36}
              height={36}
              className={`transition-all duration-500 ${isLightMode ? "object-contain" : "brightness-0 invert"}`}
            />
            <span className="font-serif text-2xl tracking-wide text-white">
              ECultivo
            </span>
          </Link>
        </div>

        {/* ENLACES */}
        <nav className="flex items-center justify-center gap-6 lg:gap-10">
          {!hideLandingLinks && (
            <>
              <Link href="/#como-funciona" className={`${textColor} text-[11px] tracking-[0.2em] uppercase hover:text-[#e8b800] transition-colors shrink-0`}>
                Como funciona
              </Link>
              <Link href="/#diseños" className={`${textColor} text-[11px] tracking-[0.2em] uppercase hover:text-[#e8b800] transition-colors shrink-0`}>
                Diseños
              </Link>
            </>
          )}
          <Link href="/login" className={`${textColor} text-[11px] tracking-[0.2em] uppercase hover:text-[#e8b800] transition-colors shrink-0`}>
            INICIAR SESIÓN
          </Link>
          <Link href="/signup" className="text-[#e8b800] font-bold text-[11px] tracking-[0.2em] uppercase border-b border-[#e8b800] pb-1 hover:text-[#f4cf3f] hover:border-[#f4cf3f] transition-colors flex items-center gap-2 shrink-0">
            REGISTRARSE <span aria-hidden="true">↗</span>
          </Link>
        </nav>

        {/* IDIOMA */}
        <div className="flex-1 flex justify-end">
        </div>

      </div>

      {/* 3. MENÚ MÓVIL DESPLEGABLE */}
      <div className={`md:hidden absolute top-[100%] left-0 right-0 border-b transition-all duration-300 ease-in-out overflow-hidden bg-[#0f2e1e]/98 backdrop-blur-md border-white/10 text-white shadow-2xl ${isMenuOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
        <nav className="flex flex-col px-6 py-2">
          {!hideLandingLinks && (
            <>
              <a href="/#como-funciona" className="text-sm tracking-widest uppercase py-4 border-b border-white/10 text-left hover:text-[#e8b800] transition-colors" onClick={() => setIsMenuOpen(false)}>
                Cómo funciona
              </a>
              <a href="/#diseños" className="text-sm tracking-widest uppercase py-4 border-b border-white/10 text-left hover:text-[#e8b800] transition-colors" onClick={() => setIsMenuOpen(false)}>
                Diseños
              </a>
            </>
          )}
          <a href="/login" className="text-sm tracking-widest uppercase py-4 border-b border-white/10 text-left hover:text-[#e8b800] transition-colors" onClick={() => setIsMenuOpen(false)}>
            Iniciar sesión
          </a>
          <a href="/signup" className="bg-[#e8b800] text-[#1a3a2a] font-extrabold text-sm tracking-widest uppercase text-center py-4 rounded-full mt-3 mb-1 hover:bg-[#f4cf3f] transition-colors" onClick={() => setIsMenuOpen(false)}>
            Registrarse
          </a>
        </nav>
      </div>

    </header>
  );
}
