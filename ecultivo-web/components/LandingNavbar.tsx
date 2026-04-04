"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="navbar-header">
      <div className={`navbar-pill ${isScrolled ? "navbar-pill--scrolled" : ""}`}>

        {/* LOGO */}
        <Link href="/" className="navbar-brand">
          <Image
            src="/logo_ecultivo.svg"
            alt="Logo ECultivo"
            width={32}
            height={32}
            className="navbar-logo"
          />
          <span className="navbar-brand-name">ECultivo</span>
        </Link>

        {/* NAV DESKTOP */}
        <nav className="navbar-nav">
          <Link href="/login" className="navbar-link">
            Iniciar sesión
          </Link>
          <Link href="/registro" className="navbar-btn-primary">
            Registrarse
          </Link>
        </nav>

        {/* TOGGLE MÓVIL */}
        <button
          className="navbar-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Alternar menú"
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* MENÚ MÓVIL */}
        <div className={`navbar-mobile-menu ${isMenuOpen ? "navbar-mobile-menu--open" : ""}`}>
          <Link
            href="/login"
            className="navbar-mobile-link"
            onClick={() => setIsMenuOpen(false)}
          >
            Iniciar sesión
          </Link>
          <Link
            href="/registro"
            className="navbar-btn-primary navbar-btn-primary--full"
            onClick={() => setIsMenuOpen(false)}
          >
            Registrarse
          </Link>
        </div>

      </div>
    </header>
  );
}