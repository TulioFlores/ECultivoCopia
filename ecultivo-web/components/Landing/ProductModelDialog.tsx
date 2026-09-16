"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

const INITIAL_ORBIT = "25deg 65deg 125%";

interface ProductModelDialogProps {
    name: string;
    model: string;
    image: string;
    onClose: () => void;
}

export default function ProductModelDialog({ name, model, image, onClose }: ProductModelDialogProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const host = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState("Cargando modelo 3D…");
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const previousFocus = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        dialog.current?.showModal();
        document.body.style.overflow = "hidden";
        let cancelled = false;
        let viewer: HTMLElement | undefined;
        const ready = () => { setLoaded(true); setStatus("Arrastra para girar el modelo."); };
        const failed = () => { setLoaded(false); setStatus("No se pudo cargar el modelo 3D. Cierra y vuelve a abrir para reintentar."); };

        import("@google/model-viewer").then(() => {
            if (cancelled || !host.current) return;
            viewer = document.createElement("model-viewer");
            const attributes = {
                src: model,
                alt: `Modelo 3D del dispositivo ECultivo: ${name}`,
                "environment-image": "/3Dmodels/studio_small_03_1k.hdr",
                exposure: "1",
                "tone-mapping": "aces",
                "camera-controls": "",
                "camera-orbit": INITIAL_ORBIT,
                "min-camera-orbit": "auto 25deg 125%",
                "max-camera-orbit": "auto 100deg 160%",
                "camera-target": "auto auto auto",
                "field-of-view": "30deg",
                "min-field-of-view": "30deg",
                "max-field-of-view": "30deg",
                "disable-pan": "",
                "shadow-intensity": "0.6",
                "shadow-softness": "1",
                "interaction-prompt": "none",
                loading: "eager",
                reveal: "auto",
                poster: image,
            };
            Object.entries(attributes).forEach(([key, value]) => viewer!.setAttribute(key, value));
            viewer.style.cssText = "width:100%;height:100%;background:transparent;--poster-color:transparent;";
            viewer.addEventListener("load", ready);
            viewer.addEventListener("error", failed);
            host.current.appendChild(viewer);
        }).catch(() => { if (!cancelled) failed(); });

        return () => {
            cancelled = true;
            viewer?.removeEventListener("load", ready);
            viewer?.removeEventListener("error", failed);
            viewer?.remove();
            document.body.style.overflow = previousOverflow;
            previousFocus?.focus();
        };
    }, [model, name, image]);

    return (
        <dialog ref={dialog} onCancel={onClose} onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
        }} aria-labelledby="product-model-title" className="fixed inset-0 m-0 h-dvh w-full max-w-none max-h-none overflow-hidden border-0 rounded-none p-0 backdrop:bg-[#071f16]/45 backdrop:backdrop-blur-2xl" style={{ background: "linear-gradient(135deg, rgba(240,245,240,.24), rgba(240,245,240,.08))", color: "#f0f5f0" }}>
            <div className="flex h-full min-h-0 flex-col p-4 md:p-8">
                <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/20 pb-3 md:pb-4">
                    <h2 id="product-model-title" className="font-serif text-3xl">{name}</h2>
                    <button autoFocus onClick={onClose} aria-label="Cerrar visor 3D" className="p-3 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 focus-visible:outline-2"><X size={22} /></button>
                </header>
                <div className="relative min-h-0 flex-1">
                    <div ref={host} className="absolute inset-0" />
                    {!loaded && <div className="absolute inset-0 pointer-events-none"><Image src={image} alt={`Vista previa: ${name}`} fill sizes="100vw" className="object-contain" /></div>}
                </div>
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-3 md:pt-4 text-sm text-[#f0f5f0]">
                    <p role="status">{status}</p>
                    <button
                        disabled={!loaded}
                        onClick={() => host.current?.querySelector("model-viewer")?.setAttribute("camera-orbit", INITIAL_ORBIT)}
                        className="underline underline-offset-4 hover:text-[#e8b800] disabled:opacity-40 focus-visible:outline-2"
                    >
                        Restablecer vista
                    </button>
                </div>
            </div>
        </dialog>
    );
}
