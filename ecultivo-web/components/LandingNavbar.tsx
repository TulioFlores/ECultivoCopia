"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, Globe, ChevronDown } from "lucide-react";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const pillBase = `transition-all duration-300 backdrop-blur-md border border-white/20 rounded-[100px] shadow-lg ${isScrolled ? "bg-[#787b80]/85" : "bg-[#919499]/65"
    }`;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "py-2" : "py-4"} px-4 md:px-8`}>

      {/* 1. MÓVIL (Y Tablet) */}
      <div className={`flex items-center justify-between md:hidden px-4 py-2.5 ${pillBase}`}>
        <button
          className="text-white p-1"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Alternar menú"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link href="/" className="flex items-center gap-2 text-white">
          <Image
            src="/logo_ecultivo.svg"
            alt="Logo ECultivo"
            width={28}
            height={28}
            className="brightness-0 invert"
          />
          <span className="font-extrabold italic text-lg lg:text-xl tracking-tighter uppercase min-w-max">ECULTIVO</span>
        </Link>

        <button className="text-white p-1" aria-label="Cambiar idioma">
          <Globe size={24} />
        </button>
      </div>

      {/* 2. ESCRITORIO */}
      <div className={`hidden md:flex flex-row items-center justify-between w-full max-w-[1400px] mx-auto transition-transform duration-300 ${isScrolled ? "scale-[0.99]" : "scale-100"}`}>

        {/* LOGO (Izquierda, fuera del pill) */}
        <div className="flex-1 flex justify-start">
          <Link href="/" className="flex items-center gap-2 text-white">
            <Image
              src="/logo_ecultivo.svg"
              alt="Logo ECultivo"
              width={36}
              height={36}
              className="brightness-0 invert"
            />
            <span className="font-extrabold text-2xl tracking-tighter uppercase drop-shadow-md">ECULTIVO</span>
          </Link>
        </div>

        {/* ENLACES (Centro, dentro de un pill largo) */}
        <nav className={`flex items-center justify-center gap-1 lg:gap-3 px-6 py-2 ${pillBase}`}>
          <Link href="#nosotros" className="text-white font-bold text-[13px] tracking-widest uppercase px-4 py-2 rounded-xl hover:bg-white/20 transition-all shrink-0">
            QUIÉNES SOMOS
          </Link>
          <Link href="#servicios" className="text-white font-bold text-[13px] tracking-widest uppercase px-4 py-2 rounded-xl hover:bg-white/20 transition-all shrink-0">
            NUESTROS SERVICIOS
          </Link>
          <Link href="/login" className="text-white font-bold text-[13px] tracking-widest uppercase px-4 py-2 rounded-xl hover:bg-white/20 transition-all shrink-0">
            INICIAR SESIÓN
          </Link>
          <Link href="/registro" className="text-white font-bold text-[13px] tracking-widest uppercase px-4 py-2 rounded-xl hover:bg-white/20 transition-all flex items-center gap-1.5 shrink-0">
            REGISTRARSE <ChevronDown size={16} />
          </Link>
        </nav>

        {/* IDIOMA (Derecha, dentro de un pill pequeño) */}
        <div className="flex-1 flex justify-end">
          <button className={`flex items-center gap-2 px-6 py-3.5 text-white hover:bg-[#787b80]/90 transition-all ${pillBase}`}>
            <Globe size={18} />
            <span className="font-bold text-[13px] tracking-widest">ES</span>
          </button>
        </div>

      </div>

      {/* 3. MENÚ MÓVIL DESPLEGABLE */}
      <div className={`md:hidden absolute top-[110%] left-4 right-4 bg-[#787b80]/95 backdrop-blur-xl border border-white/20 rounded-[2rem] p-6 flex flex-col gap-2 shadow-2xl transition-all duration-300 origin-top ${isMenuOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-50 pointer-events-none"}`}>
        <Link href="#nosotros" className="text-white font-bold text-sm tracking-widest uppercase text-center py-4 border-b border-white/10" onClick={() => setIsMenuOpen(false)}>
          Quiénes Somos
        </Link>
        <Link href="#servicios" className="text-white font-bold text-sm tracking-widest uppercase text-center py-4 border-b border-white/10" onClick={() => setIsMenuOpen(false)}>
          Servicios
        </Link>
        <Link href="/login" className="text-white font-bold text-sm tracking-widest uppercase text-center py-4 border-b border-white/10" onClick={() => setIsMenuOpen(false)}>
          Iniciar sesión
        </Link>
        <Link href="/registro" className="bg-white text-gray-900 font-extrabold text-sm tracking-widest uppercase text-center py-4 rounded-full mt-4" onClick={() => setIsMenuOpen(false)}>
          Registrarse
        </Link>
      </div>

    </header>
  );
}