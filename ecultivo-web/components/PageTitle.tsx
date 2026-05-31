"use client";

import { useEffect } from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { NOTIFICATION_COUNT_EVENT, readStoredNotificationCount } from "@/utils/notificationTitle";

const pageTitles: Record<string, string> = {
  "/": "Inicio | ECultivo",
  "/auth/mfa": "Verificacion MFA | ECultivo",
  "/analytics": "Analiticas | ECultivo",
  "/auth/oauth-complete": "Completando inicio de sesion | ECultivo",
  "/doctor-ebee": "Doctor Ebee | ECultivo",
  "/ebeenator": "Ebeenator | ECultivo",
  "/forgot-password": "Recuperar contrasena | ECultivo",
  "/home": "Panel | ECultivo",
  "/login": "Iniciar sesion | ECultivo",
  "/notifications": "Notificaciones | ECultivo",
  "/planta": "Planta | ECultivo",
  "/privacy": "Politica de privacidad | ECultivo",
  "/profile": "Perfil | ECultivo",
  "/reset-password": "Restablecer contrasena | ECultivo",
  "/signup": "Crear cuenta | ECultivo",
  "/terms": "Terminos de servicio | ECultivo",
};

function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) {
    return pageTitles[pathname];
  }

  if (/^\/planta\/[^/]+\/analytics$/.test(pathname)) {
    return "Analiticas de planta | ECultivo";
  }

  if (/^\/planta\/[^/]+$/.test(pathname)) {
    return "Detalle de planta | ECultivo";
  }

  return "Pagina no encontrada | ECultivo";
}

function canShowNotificationCount(pathname: string): boolean {
  const notificationRoutes = [
    "/analytics",
    "/doctor-ebee",
    "/home",
    "/notifications",
    "/planta",
    "/profile",
  ];

  return notificationRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function hasSessionHint(): boolean {
  try {
    return Boolean(window.localStorage.getItem("user"));
  } catch {
    return false;
  }
}

function formatTitle(title: string, notificationCount: number) {
  return notificationCount > 0 ? `(${notificationCount}) ${title}` : title;
}

export default function PageTitle() {
  const pathname = usePathname();
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setNotificationCount(readStoredNotificationCount());
    });

    const handleNotificationCount = (event: Event) => {
      const count = (event as CustomEvent<{ count?: number }>).detail?.count;
      if (typeof count === "number") {
        setNotificationCount(Math.max(0, Math.floor(count)));
      }
    };

    window.addEventListener(NOTIFICATION_COUNT_EVENT, handleNotificationCount);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener(NOTIFICATION_COUNT_EVENT, handleNotificationCount);
    };
  }, []);

  useEffect(() => {
    const applyTitle = () => {
      const visibleNotificationCount =
        canShowNotificationCount(pathname) && hasSessionHint() ? notificationCount : 0;
      const title = formatTitle(getPageTitle(pathname), visibleNotificationCount);

      if (document.title !== title) {
        document.title = title;
      }
    };

    applyTitle();
    const frameId = window.requestAnimationFrame(applyTitle);
    const timeoutId = window.setTimeout(applyTitle, 250);
    const titleObserver = new MutationObserver(applyTitle);
    titleObserver.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    window.addEventListener("pageshow", applyTitle);
    window.addEventListener("hashchange", applyTitle);
    window.addEventListener("storage", applyTitle);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
      titleObserver.disconnect();
      window.removeEventListener("pageshow", applyTitle);
      window.removeEventListener("hashchange", applyTitle);
      window.removeEventListener("storage", applyTitle);
    };
  }, [pathname, notificationCount]);

  return null;
}
