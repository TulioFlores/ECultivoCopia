"use client";

import Image from "next/image";
import { ArrowRight, Sun, Wifi, Droplets } from "lucide-react";

// Datos de prueba: Diferentes colores/acabados del módulo Smart ECultivo
const designs = [
    {
        id: "modelo-casa",
        name: "Diseño Casita",
        badge: "Más Vendido",
        description: "Un diseño clásico y acogedor en forma de cabaña. Se integra de manera hogareña y elegante en tu jardín o huerto familiar.",
        image: "/productsimages/casa.jpg",
        price: "$2,499",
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
        image: "/productsimages/hongo.png",
        price: "$2,499",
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
        image: "/productsimages/rana.png",
        price: "$2,699",
        specs: [
            { icon: Sun, value: "Energía", label: "Autónoma" },
            { icon: Wifi, value: "Wi-Fi", label: "IoT" },
            { icon: Droplets, value: "IP65", label: "Exterior" },
        ],
    }
];

export default function ProductDesigns() {
    return (
        <section className="py-24 bg-gray-50" id="diseños">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">

                {/* Encabezado de la sección */}
                <div className="mb-16 text-center md:text-left">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-4">
                        Un diseño para cada espacio
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl">
                        Elige la edición de Smart ECultivo que mejor se integre en tu entorno. Cada módulo cuenta con autonomía energética completa y conectividad inteligente para cuidar de tus plantas sin esfuerzo.
                    </p>
                </div>

                {/* Grid de Tarjetas */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {designs.map((design) => (
                        <div
                            key={design.id}
                            className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
                        >
                            {/* Contenedor de Imagen */}
                            <div className="relative w-full h-56 rounded-2xl bg-gray-100 overflow-hidden mb-5">
                                {/* Etiqueta / Badge */}
                                <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm">
                                    {design.badge}
                                </div>

                                <Image
                                    src={design.image}
                                    alt={design.name}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                            </div>

                            {/* Información Principal */}
                            <div className="px-2">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{design.name}</h3>
                                <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px]">
                                    {design.description}
                                </p>

                                {/* Especificaciones (Copiando el estilo de la imagen) */}
                                <div className="flex items-center justify-between py-5 my-5 border-y border-gray-100">
                                    {design.specs.map((spec, index) => {
                                        const Icon = spec.icon;
                                        return (
                                            <div key={index} className="flex flex-col items-center gap-1 w-1/3">
                                                <Icon className="w-5 h-5 text-gray-400 mb-1" />
                                                <span className="text-sm font-bold text-gray-900">{spec.value}</span>
                                                <span className="text-xs font-medium text-gray-500">{spec.label}</span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Footer de la tarjeta: Precio y Botón */}
                                <div className="flex items-center justify-between pt-1">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 font-medium">Precio estimado</span>
                                        <span className="text-xl font-extrabold text-gray-900">{design.price}</span>
                                    </div>

                                    <button
                                        className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-900 text-white transition-all duration-300 hover:bg-green-600 hover:shadow-lg hover:scale-105"
                                        aria-label={`Ver detalles de ${design.name}`}
                                    >
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}