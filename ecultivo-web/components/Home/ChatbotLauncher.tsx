"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { Chatbot } from "./Chatbot";

const ChatDrawer = dynamic(
  () => import("./ChatDrawer").then((mod) => ({ default: mod.ChatDrawer })),
  { ssr: false }
);

export function ChatbotLauncher() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const allowedPaths = ["/", "/home", "/planta", "/analytics"];
  const isAllowed = allowedPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );

  if (!mounted || !isAllowed) return null;

  return (
    <>
      {/* En la landing de escritorio se muestra el chat contextual tipo tarjeta. */}
      {pathname === "/" && (
        <div className="hidden md:block">
          <Chatbot />
        </div>
      )}

      {/* El drawer actual se conserva en móvil y en todas las páginas internas. */}
      <div className={pathname === "/" ? "md:hidden" : undefined}>
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-amber-400 text-white shadow-lg shadow-amber-400/30 flex items-center justify-center hover:bg-amber-500 hover:scale-105 active:scale-95 transition-all duration-200 animate-bounce"
            aria-label="Abrir chat"
          >
            <img src="/abeja.svg" alt="Bee" className="w-7 h-7 object-contain" />
          </button>
        )}
        <ChatDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
      </div>
    </>
  );
}
