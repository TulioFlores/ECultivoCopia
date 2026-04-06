"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, Globe, ChevronDown } from "lucide-react";
import { stepsData } from "@/utils/data";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      // Calculamos la distancia total anclada del HeroAnimation (stepsData.length * 800)
      const pinDistance = stepsData.length * 800;
      // Cuando sobrepasamos la zona de anclaje + la pantalla donde el hero sube (-80px del nav)
      setIsPastHero(window.scrollY > (pinDistance + window.innerHeight - 80));
    };

    // Chequear al cargar la página
    handleScroll();

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Clases condicionales para el Navbar contenedor entero
  const headerBg = isPastHero
    ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-200"
    : "bg-transparent";

  // Colores de texto y hover genéricos
  const textColor = isPastHero ? "text-gray-900" : "text-white";
  const hoverBg = isPastHero ? "hover:bg-gray-100" : "hover:bg-white/20";

  // Clases para los "pills" cuando estamos en la zona oscura (hero animation)
  const pillBase = isPastHero
    ? "bg-transparent border-transparent"
    : `backdrop-blur-md border border-white/20 shadow-lg ${isScrolled ? "bg-[#787b80]/85" : "bg-[#919499]/65"}`;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 md:px-8 ${headerBg} ${isPastHero ? "py-1" : (isScrolled ? "py-2" : "py-4")}`}>

      {/* 1. MÓVIL (Y Tablet) */}
      <div className={`flex items-center justify-between md:hidden px-4 ${isPastHero ? "py-1.5" : "py-2.5"} rounded-[100px] transition-all duration-300 ${pillBase}`}>
        <button
          className={`${textColor} p-1`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Alternar menú"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link href="/" className={`flex items-center gap-2 ${textColor}`}>
          <Image
            src="/logo_ecultivo.svg"
            alt="Logo ECultivo"
            width={28}
            height={28}
            className={`transition-all duration-500 ${isPastHero ? "object-contain" : "brightness-0 invert"}`}
          />
          <span className="font-extrabold italic text-lg lg:text-xl tracking-tighter uppercase min-w-max">ECULTIVO</span>
        </Link>

        <button className={`${textColor} p-1`} aria-label="Cambiar idioma">
          <Globe size={24} />
        </button>
      </div>

      {/* 2. ESCRITORIO */}
      <div className={`hidden md:flex flex-row items-center justify-between w-full max-w-[1400px] mx-auto transition-transform duration-300 ${(isScrolled && !isPastHero) ? "scale-[0.99]" : "scale-100"}`}>

        {/* LOGO */}
        <div className="flex-1 flex justify-start">
          <Link href="/" className={`flex items-center gap-2 ${textColor}`}>
            <Image
              src="/logo_ecultivo.svg"
              alt="Logo ECultivo"
              width={36}
              height={36}
              className={`transition-all duration-500 ${isPastHero ? "object-contain" : "brightness-0 invert"}`}
            />
            <span className={`font-extrabold text-2xl tracking-tighter uppercase transition-all duration-300 ${!isPastHero ? "drop-shadow-md" : ""}`}>
              ECULTIVO
            </span>
          </Link>
        </div>

        {/* ENLACES */}
        <nav className={`flex items-center justify-center gap-1 lg:gap-3 px-6 ${isPastHero ? "py-1" : "py-2"} rounded-[100px] transition-all duration-300 ${pillBase}`}>
          <Link href="#nosotros" className={`${textColor} font-bold text-[13px] tracking-widest uppercase px-4 ${isPastHero ? "py-1.5" : "py-2"} rounded-xl ${hoverBg} transition-colors shrink-0`}>
            QUIÉNES SOMOS
          </Link>
          <Link href="/login" className={`${textColor} font-bold text-[13px] tracking-widest uppercase px-4 ${isPastHero ? "py-1.5" : "py-2"} rounded-xl ${hoverBg} transition-colors shrink-0`}>
            INICIAR SESIÓN
          </Link>
          <Link href="/registro" className={`${textColor} font-bold text-[13px] tracking-widest uppercase px-4 ${isPastHero ? "py-1.5" : "py-2"} rounded-xl ${hoverBg} transition-colors flex items-center gap-1.5 shrink-0`}>
            REGISTRARSE
          </Link>
        </nav>

        {/* IDIOMA */}
        <div className="flex-1 flex justify-end">
          <button className={`flex items-center gap-2 px-6 ${isPastHero ? "py-1.5" : "py-3.5"} rounded-[100px] transition-all duration-300 ${textColor} ${hoverBg} ${pillBase}`}>
            <Globe size={18} />
            <span className="font-bold text-[13px] tracking-widest">ES</span>
          </button>
        </div>

      </div>

      {/* 3. MENÚ MÓVIL DESPLEGABLE */}
      <div className={`md:hidden absolute top-[110%] left-4 right-4 border rounded-[2rem] p-6 flex flex-col gap-2 transition-all duration-300 origin-top ${isPastHero ? "bg-white border-gray-200 text-gray-900 shadow-xl" : "bg-[#787b80]/95 backdrop-blur-xl border-white/20 text-white shadow-2xl"} ${isMenuOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-50 pointer-events-none"}`}>
        <Link href="#nosotros" className={`font-bold text-sm tracking-widest uppercase text-center py-4 border-b ${isPastHero ? "border-gray-100" : "border-white/10"}`} onClick={() => setIsMenuOpen(false)}>
          Quiénes Somos
        </Link>
        <Link href="#servicios" className={`font-bold text-sm tracking-widest uppercase text-center py-4 border-b ${isPastHero ? "border-gray-100" : "border-white/10"}`} onClick={() => setIsMenuOpen(false)}>
          Servicios
        </Link>
        <Link href="/login" className={`font-bold text-sm tracking-widest uppercase text-center py-4 border-b ${isPastHero ? "border-gray-100" : "border-white/10"}`} onClick={() => setIsMenuOpen(false)}>
          Iniciar sesión
        </Link>
        <Link href="/registro" className={`${isPastHero ? "bg-gray-900 text-white" : "bg-white text-gray-900"} font-extrabold text-sm tracking-widest uppercase text-center py-4 rounded-full mt-4`} onClick={() => setIsMenuOpen(false)}>
          Registrarse
        </Link>
      </div>

    </header>
  );
}