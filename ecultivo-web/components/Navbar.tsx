"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, BellRing, User, LogOut, Menu, X, Stethoscope } from "lucide-react";
import { getSocket } from "@/lib/socket";
import { csrfFetch } from "@/lib/csrf";
import type { Socket } from "socket.io-client";
import { publishNotificationCount } from "@/utils/notificationTitle";

type NavbarProps = {
  activeRoute?: "notificaciones" | "perfil" | "doctor-ebee";
  unreadCount?: number;
};

interface NotificationsSummaryResponse {
  unreadCount?: number;
}

interface DeviceSummary {
  id: string;
}

interface DevicesResponse {
  datos?: DeviceSummary[];
}

export default function Navbar({ activeRoute, unreadCount: propUnreadCount }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [underlineStyle, setUnderlineStyle] = useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const navRef = useRef<HTMLDivElement>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const displayUnreadCount = propUnreadCount ?? unreadCount;

  const navItems = [
    { id: "notificaciones", label: "Notificaciones", href: "/notifications", icon: Bell },
    { id: "doctor-ebee", label: "Dr. Ebee", href: "/doctor-ebee", icon: Stethoscope },
    { id: "perfil", label: "Perfil", href: "/profile", icon: User },
  ];

  // 1. Carga inicial del número de notificaciones no leídas y escucha por WebSockets
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (propUnreadCount !== undefined) return;
      try {
        const response = await fetch('/api/notificaciones?page=1&limit=1&days=7', { credentials: 'include' });
        const json = await response.json() as NotificationsSummaryResponse;
        if (response.ok) {
          const nextCount = json.unreadCount ?? 0;
          setUnreadCount(nextCount);
          publishNotificationCount(nextCount);
        }
      } catch (err) {
        console.error("Error al cargar contador de notificaciones:", err);
      }
    };

    fetchUnreadCount();

    let socket: Socket | null = null;
    let notificationHandler: (() => void) | null = null;
    const setupSockets = async () => {
      try {
        const response = await fetch('/api/dispositivos', { credentials: 'include' });
        const json = await response.json() as DevicesResponse;
        if (response.ok && json.datos) {
          const activeSocket = getSocket();
          socket = activeSocket;
          json.datos.forEach((device) => {
            activeSocket.emit('join-device', device.id);
          });

          notificationHandler = () => {
            if (propUnreadCount === undefined) {
              setUnreadCount((prev) => {
                const nextCount = prev + 1;
                publishNotificationCount(nextCount);
                return nextCount;
              });
            }
          };

          activeSocket.on('notification', notificationHandler);
        }
      } catch (err) {
        console.error("Error al configurar sockets en navbar:", err);
      }
    };

    setupSockets();

    // Limpiar listener al desmontar el componente
    return () => {
      if (socket) {
        if (notificationHandler) socket.off('notification', notificationHandler);
      }
    };
  }, [propUnreadCount]);

  useEffect(() => {
    if (navRef.current && activeRoute) {
      let activeElement: HTMLElement | null = null;

      if (activeRoute === 'notificaciones') {
        activeElement = navRef.current.querySelector('a[href*="notifications"]') as HTMLElement;
      } else if (activeRoute === 'perfil') {
        activeElement = navRef.current.querySelector('a[href*="profile"]') as HTMLElement;
      } else if (activeRoute === 'doctor-ebee') {
        activeElement = navRef.current.querySelector('a[href*="doctor-ebee"]') as HTMLElement;
      }

      if (activeElement) {
        setUnderlineStyle({
          left: navRef.current.offsetLeft + activeElement.offsetLeft,
          width: activeElement.offsetWidth,
        });
      }
    }
  }, [activeRoute]);

  const handleLogout = async () => {
    try {
      await csrfFetch(`/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      localStorage.removeItem('user');
      window.location.href = '/login';
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      // Forzar salida aunque falle el servidor
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  };

  return (
    <header className="w-full bg-surface sticky top-0 z-50 border-b border-outline-subtle">
      <div className="mx-auto flex max-w-300 items-center justify-between px-4 md:px-8 py-3 relative">

        {/* LOGO */}
        <Link href="/home" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Image src="/logo_ecultivo.svg" alt="Logo ECultivo" width={32} height={32} />
          <span className="brand-title hidden sm:block">ECultivo</span>
        </Link>

        {/* NAVEGACIÓN DESKTOP */}
        <nav ref={navRef} className="hidden md:flex md:items-center gap-8 relative">
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            const isNotif = item.id === "notificaciones";
            // Si hay notificaciones sin leer, mostramos el ícono BellRing
            const Icon = isNotif && displayUnreadCount > 0 ? BellRing : item.icon;

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${isActive
                  ? "text-brand-main"
                  : "text-content-muted hover:text-brand-main"
                  }`}
              >
                <div className="relative flex items-center">
                  <Icon
                    size={18}
                    className={isNotif && displayUnreadCount > 0 ? "text-error-main animate-pulse" : ""}
                  />
                  {isNotif && displayUnreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-error-main text-[9px] font-bold text-white ring-1 ring-surface">
                      {displayUnreadCount > 99 ? '99+' : displayUnreadCount}
                    </span>
                  )}
                </div>
                {item.label}
              </Link>
            );
          })}

          {/* BOTÓN SALIR */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm font-medium text-error-main hover:text-error-hover transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            Cerrar Sesión
          </button>
        </nav>

        {/* UNDERLINE ACTIVO */}
        {activeRoute && underlineStyle.width > 0 && (
          <div
            className="absolute bottom-0 h-1 bg-brand-main hidden md:block transition-all duration-300 pointer-events-none"
            style={{
              left: `${underlineStyle.left}px`,
              width: `${underlineStyle.width}px`,
            }}
          ></div>
        )}

        {/* BOTÓN MENÚ MÓVIL */}
        <button
          className="md:hidden text-content-muted p-2 hover:bg-surface-hover rounded-md transition-colors cursor-pointer"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Alternar menú"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MENÚ MÓVIL DESPLEGABLE */}
      {isMenuOpen && (
        <div className="md:hidden bg-surface border-b border-outline-subtle px-4 py-3 flex flex-col space-y-2 shadow-lg absolute w-full top-full left-0 z-40">
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            const isNotif = item.id === "notificaciones";
            const Icon = isNotif && displayUnreadCount > 0 ? BellRing : item.icon;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center justify-between p-3 rounded-lg transition-colors cursor-pointer ${isActive
                  ? "bg-brand-subtle text-brand-strong"
                  : "text-content-muted hover:bg-surface-hover"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={20}
                    className={isNotif && displayUnreadCount > 0 ? "text-error-main" : ""}
                  />
                  <span className="font-medium">{item.label}</span>
                </div>
                {isNotif && displayUnreadCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-error-main px-2 text-[10px] font-bold text-white">
                    {displayUnreadCount}
                  </span>
                )}
              </Link>
            );
          })}

          <hr className="border-outline-subtle my-2" />

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 rounded-lg text-error-main hover:bg-error-subtle transition-colors w-full text-left cursor-pointer"
          >
            <LogOut size={20} />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      )}
    </header>
  );
}
