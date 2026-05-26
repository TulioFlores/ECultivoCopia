"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/": "Inicio | ECultivo",
  "/analytics": "Analiticas | ECultivo",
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

export default function PageTitle() {
  const pathname = usePathname();

  useEffect(() => {
    const title = getPageTitle(pathname);

    const applyTitle = () => {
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

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
      titleObserver.disconnect();
      window.removeEventListener("pageshow", applyTitle);
      window.removeEventListener("hashchange", applyTitle);
    };
  }, [pathname]);

  return null;
}
