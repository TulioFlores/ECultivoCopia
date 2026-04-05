"use client";

import Image from "next/image";
import { ArrowRight, Sun, Wifi, Droplets } from "lucide-react";

// Datos de prueba: Diferentes colores/acabados del módulo Smart ECultivo
const designs = [
    {
        id: "blanco-nieve",
        name: "Edición Nieve",
        badge: "Más Vendido",
        description: "Acabado blanco mate que refleja el calor, ideal para huertos soleados.",
        image: "/images/design-white.webp", // Reemplaza con tu imagen
        price: "$2,499",
        specs: [
            { icon: Sun, value: "100%", label: "Solar" },
            { icon: Wifi, value: "Wi-Fi", label: "IoT" },
            { icon: Droplets, value: "IP65", label: "Exterior" },
        ],
    },
    {
        id: "gris-grafito",
        name: "Edición Grafito",
        badge: "Nuevo",
        description: "Textura rugosa y oscura que se camufla perfectamente con la tierra y el entorno.",
        image: "/images/design-gray.webp", // Reemplaza con tu imagen
        price: "$2,499",
        specs: [
            { icon: Sun, value: "100%", label: "Solar" },
            { icon: Wifi, value: "Wi-Fi", label: "IoT" },
            { icon: Droplets, value: "IP65", label: "Exterior" },
        ],
    },
    {
        id: "verde-eco",
        name: "Edición Eco",
        badge: "Edición Limitada",
        description: "Carcasa fabricada con plásticos reciclados en un tono verde natural.",
        image: "/images/design-green.webp", // Reemplaza con tu imagen
        price: "$2,699",
        specs: [
            { icon: Sun, value: "100%", label: "Solar" },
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
                        Diseñado para tu entorno
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl">
                        Descubre las diferentes variantes de carcasas de Smart ECultivo. Misma tecnología IoT y ahorro de agua, diferente estilo para tu huerto o cultivo.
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

                                {/* Nota: Reemplaza este div por el componente <Image /> cuando tengas tus renders.
                  Ejemplo:
                  <Image src={design.image} alt={design.name} fill className="object-cover" />
                */}
                                <div className="w-full h-full flex items-center justify-center text-gray-400 group-hover:scale-105 transition-transform duration-500">
                                    [Imagen 3D {design.name}]
                                </div>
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