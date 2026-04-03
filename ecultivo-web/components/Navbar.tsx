"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Home, User, Bell, LogOut, Menu, X } from "lucide-react";

type NavbarProps = {
  activeRoute?: "inicio" | "perfil" | "notificaciones" | "planta" | "analytics";
};

export default function Navbar({ activeRoute }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { id: "inicio", label: "Inicio", href: "/", icon: Home },
    { id: "perfil", label: "Perfil", href: "/perfil", icon: User },
    { id: "notificaciones", label: "Notificaciones", href: "/notificaciones", icon: Bell },
  ];

  return (
    <header className="w-full bg-surface border-b border-outline-subtle shadow-sm sticky top-0 z-50">
      <div className="mx-auto flex max-w-300 items-center justify-between px-4 py-3 md:px-8">
        
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Image src="/logo_ecultivo.svg" alt="Logo ECultivo" width={32} height={32} />
          <span className="brand-title hidden sm:block">ECultivo</span>
        </Link>

        {/* NAVEGACIÓN DESKTOP */}
        <nav className="hidden md:flex md:items-center space-x-6">
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex items-center gap-2 text-sm font-medium pb-1 transition-colors ${
                  isActive
                    ? "nav-active"
                    : "text-content-muted hover:text-brand-main border-b-2 border-transparent"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}

          {/* LÍNEA DIVISORIA */}
          <div className="h-6 w-px bg-outline-strong mx-2"></div>
          
          {/* BOTÓN SALIR */}
          <button className="flex items-center gap-2 text-sm font-medium text-error-main hover:text-error-hover transition-colors">
            <LogOut size={18} />
            Salir
          </button>
        </nav>

        {/* BOTÓN MENÚ MÓVIL */}
        <button
          className="md:hidden text-content-muted p-2 hover:bg-surface-hover rounded-md transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Alternar menú"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MENÚ MÓVIL DESPLEGABLE */}
      {isMenuOpen && (
        <div className="md:hidden bg-surface border-b border-outline-subtle px-4 py-3 flex flex-col space-y-2 shadow-lg absolute w-full top-full left-0">
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-brand-subtle text-brand-strong"
                    : "text-content-muted hover:bg-surface-hover"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
          
          <hr className="border-outline-subtle my-2" />
          
          <button className="flex items-center gap-3 p-3 rounded-lg text-error-main hover:bg-error-subtle w-full text-left transition-colors">
            <LogOut size={20} />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      )}
    </header>
  );
}