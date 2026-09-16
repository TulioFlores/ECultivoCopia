"use client";

import Image from "next/image";
import { useState } from "react";
import dynamic from "next/dynamic";
const ProductModelDialog = dynamic(() => import("./ProductModelDialog"), { ssr: false });
import { ArrowRight, Sun, Wifi, Droplets, Heart } from "lucide-react";

// Datos de prueba: Diferentes colores/acabados del módulo Smart ECultivo
const designs = [
    {
        id: "modelo-casa",
        name: "Diseño Casita",
        badge: "Más Vendido",
        description: "Un diseño clásico y acogedor en forma de cabaña. Se integra de manera hogareña y elegante en tu jardín o huerto familiar.",
        image: "/productsimages/casa_916.png",
        model: "/3Dmodels/casita_web.glb",
        framing: { scale: 1, x: "1.5%", y: "-2%" },
        price: "$4,220.08",
        specs: [
            { icon: Sun, value: "Energía", label: "Autónoma" },
            { icon: Wifi, value: "Wi-Fi", label: "IoT" },
            { icon: Droplets, value: "IP65", label: "Exterior" },
        ],
    },
    {
        id: "modelo-hongo",
        name: "Diseño Hongo",
        badge: "Nuevo",
        description: "Su divertida silueta de seta se camufla a la perfección entre la tierra y tus plantas, dándole un toque mágico y orgánico a tu cultivo.",
        image: "/productsimages/hongo_916.png",
        model: "/3Dmodels/hongo_web.glb",
        framing: { scale: 1.22, x: "0%", y: "-3%" },
        price: "$4,220.08",
        specs: [
            { icon: Sun, value: "Energía", label: "Autónoma" },
            { icon: Wifi, value: "Wi-Fi", label: "IoT" },
            { icon: Droplets, value: "IP65", label: "Exterior" },
        ],
    },
    {
        id: "modelo-rana",
        name: "Diseño Ranita",
        badge: "Edición Limitada",
        description: "Un cuerpo amigable y vibrante en forma de rana, aportando vida y personalidad a tu huerto mientras monitorea todo silenciosamente.",
        image: "/productsimages/rana_916.png",
        model: "/3Dmodels/rana_web.glb",
        framing: { scale: 1.18, x: "1%", y: "-5%" },
        price: "$4,420.99",
        specs: [
            { icon: Sun, value: "Energía", label: "Autónoma" },
            { icon: Wifi, value: "Wi-Fi", label: "IoT" },
            { icon: Droplets, value: "IP65", label: "Exterior" },
        ],
    }
];

export default function ProductDesigns() {
    const [selectedDesign, setSelectedDesign] = useState<(typeof designs)[number] | null>(null);
    return (
        <section className="py-24 bg-[#1a3a2a]" id="diseños">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">

                {/* Encabezado de la sección */}
                <div className="mb-16 text-center md:text-left">
                    <p className="text-xs font-bold tracking-[0.28em] text-[#e8b800] uppercase mb-4">03 — Diseños</p>
                    <h2 className="text-4xl md:text-6xl font-serif text-[#f0f5f0] tracking-tight mb-4">
                        Un diseño para cada espacio
                    </h2>
                    <p className="text-lg text-[#c5ddc0] max-w-2xl leading-relaxed">
                        Elige la edición de Smart ECultivo que mejor se integre en tu entorno. Cada módulo cuenta con autonomía energética completa y conectividad inteligente para cuidar de tus plantas sin esfuerzo.
                    </p>
                </div>

                {/* Grid de Tarjetas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {designs.map((design) => (
                        <div
                            key={design.id}
                            className="relative w-full aspect-[9/16] rounded-[2.5rem] overflow-hidden group shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.15)] ring-1 ring-black/5"
                        >
                            {/* Compensa el margen exportado de cada modelo sin deformarlo.
                                El hover vive en otra capa para conservar este encuadre. */}
                            <div className="absolute inset-0 z-0 transition-transform duration-700 motion-safe:group-hover:scale-105">
                            <Image
                                src={design.image}
                                alt={design.name}
                                fill
                                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                className="object-cover"
                                style={{
                                    transform: `translate(${design.framing.x}, ${design.framing.y}) scale(${design.framing.scale})`,
                                    transformOrigin: "50% 55%",
                                }}
                            />
                            </div>

                            {/* Gradiente oscuro inferior para dar legibilidad al texto (como en la imagen) */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none z-10 transition-opacity duration-300" />

                            {/* Botón de Guardar (Corazón) Arriba a la derecha */}
                            <button
                                className="absolute top-5 right-5 z-20 w-10 h-10 bg-[#f0f5f0] rounded-full flex items-center justify-center shadow-sm text-[#1a3a2a] transition-transform hover:scale-110"
                                aria-label="Guardar en favoritos"
                            >
                                <Heart className="w-5 h-5" />
                            </button>

                            {/* Badge Arriba a la izquierda si existe */}
                            {design.badge && (
                                <div className="absolute top-6 left-6 z-20 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold text-gray-900 shadow-sm">
                                    {design.badge}
                                </div>
                            )}

                            {/* Contenido (Textos, Precio y Botones alineados abajo) */}
                            <div className="absolute bottom-0 left-0 right-0 p-6 z-20 flex flex-col justify-end">

                                <h3 className="text-[26px] leading-tight font-semibold text-white mb-2">{design.name}</h3>
                                <p className="text-sm text-gray-300 line-clamp-2 mb-4 font-light mr-4">
                                    {design.description}
                                </p>

                                {/* Especificaciones (Adaptadas al estilo de las estrellas amarillas de la imagen) */}
                                <div className="flex items-center gap-4 mb-4">
                                    {design.specs.map((spec, index) => {
                                        const Icon = spec.icon;
                                        return (
                                            <div key={index} className="flex items-center gap-1.5">
                                                <Icon className="w-4 h-4 text-yellow-400" fill="currentColor" />
                                                <span className="text-sm font-medium text-gray-200">{spec.value}</span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Precio (Blanco y grande) */}
                                <div className="flex items-center gap-3 mb-6">
                                    <span className="text-3xl font-bold text-white">{design.price}</span>
                                </div>

                                {/* Botones (Add to Cart / Quick View) */}
                                <div className="flex items-center gap-3">
                                    <button
                                        className="flex-[1.5] bg-white text-gray-900 font-semibold py-3.5 px-4 rounded-full hover:bg-gray-100 transition-colors text-sm text-center"
                                    >
                                        Añadir al carrito
                                    </button>
                                    <button
                                        onClick={() => setSelectedDesign(design)}
                                        aria-haspopup="dialog"
                                        className="flex-1 border border-white/60 text-white font-semibold py-3.5 px-4 rounded-full hover:bg-white/10 transition-colors text-sm text-center"
                                    >
                                        Detalles
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
            {selectedDesign && <ProductModelDialog key={selectedDesign.id} name={selectedDesign.name} model={selectedDesign.model} image={selectedDesign.image} onClose={() => setSelectedDesign(null)} />}
        </section>
    );
}
