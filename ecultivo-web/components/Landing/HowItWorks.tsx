"use client";

import Image from "next/image";
import { Cpu, Wifi, Smartphone, Droplets } from "lucide-react";

interface StepMedia {
    type: "image" | "video";
    src: string;
    alt?: string;
    poster?: string;
    objectFit?: "cover" | "contain";
}

interface Step {
    id: number;
    title: string;
    description: string;
    icon: React.ElementType;
    features: string[];
    media: StepMedia;
}

const steps: Step[] = [
    {
        id: 1,
        title: "Instalación Plug & Play",
        description: "Coloca el módulo central en tu huerto y entierra los sensores en la zona radicular. Gracias a su panel solar integrado, el sistema es 100% autónomo y no requiere de complejas instalaciones eléctricas.",
        icon: Cpu,
        features: ["Microcontrolador ESP32", "Energía solar continua", "Sensores de alta precisión"],
        media: { type: "image", src: "/HowWorks/instalacion.png", alt: "Instalación Plug & Play" }
    },
    {
        id: 2,
        title: "Conexión a la Nube",
        description: "El módulo recopila datos críticos como humedad del suelo, temperatura y pH, enviándolos de forma segura a través de Wi-Fi a nuestros servidores. Los datos se almacenan y procesan en tiempo real.",
        icon: Wifi,
        features: ["Base de datos TimescaleDB", "Servidor seguro (VPS)", "Sincronización instantánea"],
        media: { type: "video", src: "/HowWorks/nube.mp4", poster: "/HowWorks/poster.webp" }
    },
    {
        id: 3,
        title: "Monitoreo en tu Bolsillo",
        description: "Accede a la aplicación móvil desde cualquier lugar. Visualiza el estado de tus plantas mediante gráficas intuitivas, recibe alertas tempranas y toma decisiones informadas antes de que tus cultivos sufran estrés.",
        icon: Smartphone,
        features: ["App multiplataforma", "Gráficas históricas", "Alertas personalizables"],
        media: { type: "image", src: "/HowWorks/app.png", alt: "App de Monitoreo" }
    },
    {
        id: 4,
        title: "Riego Inteligente y Ahorro",
        description: "El sistema automatiza la apertura de válvulas solo cuando la tierra realmente lo necesita. Evita el desperdicio de agua, previene la pudrición de raíces y maximiza la eficiencia de tu huerto.",
        icon: Droplets,
        features: ["Ahorro hídrico significativo", "Prevención de enfermedades", "Crecimiento óptimo"],
        media: { type: "image", src: "/HowWorks/wateroptimization.png", alt: "Ahorro de Agua" }
    }
];

export default function HowItWorks() {
    return (
        <section className="py-24 bg-[#f0f5f0] overflow-hidden" id="como-funciona">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">

                {/* Encabezado */}
                <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-10 lg:gap-24 items-end mb-24">
                    <div>
                        <p className="text-xs font-bold tracking-[0.28em] text-[#dd4444] uppercase mb-6">02 — El sistema</p>
                        <h2 className="text-5xl md:text-7xl font-serif text-[#1a3a2a] tracking-tight leading-[.95]">
                            Del suelo a tu pantalla.
                        </h2>
                    </div>
                    <p className="text-lg md:text-xl text-[#556655] leading-relaxed max-w-lg pb-1">
                        ECultivo convierte señales invisibles del cultivo en decisiones claras para cuidar mejor cada planta.
                    </p>
                </div>

                {/* Pasos en Zig-Zag */}
                <div className="relative space-y-20 before:absolute before:hidden lg:before:block before:left-1/2 before:top-8 before:bottom-8 before:w-px before:bg-[#c5ddc0]">
                    {steps.map((step, index) => {
                        const isEven = index % 2 === 1;
                        const Icon = step.icon;

                        return (
                            <div
                                key={step.id}
                                className={`relative flex flex-col gap-8 lg:gap-16 items-center ${isEven ? "lg:flex-row-reverse" : "lg:flex-row"
                                    }`}
                            >

                                {/* Lado de la Imagen */}
                                <div className="w-full lg:w-1/2">
                                    <div className={`relative aspect-[16/10] rounded-[2rem] overflow-hidden shadow-xl border-2 group lg:rotate-[-1deg] hover:rotate-0 transition-transform duration-500 ${index === 1 ? "bg-[#d9eeeb] border-[#2a8a7a]" : index === 2 ? "bg-[#f5dddd] border-[#dd4444]" : index === 3 ? "bg-[#fff1bd] border-[#e8b800]" : "bg-[#e8f0e5] border-[#3a7a4a]"}`}>
                                        {/* Número de paso flotante gigante */}
                                        <div className={`absolute top-5 left-6 text-sm font-bold tracking-[0.25em] z-20 ${index === 1 ? "text-[#2a8a7a]" : index === 2 ? "text-[#dd4444]" : "text-[#e8b800]"}`}>0{step.id}</div>
                                        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#1a3a2a]/35 to-transparent pointer-events-none" />

                                        {/* Media Content */}
                                        <div className="absolute inset-0 z-10 group-hover:scale-105 transition-transform duration-700">
                                            {step.media.type === "image" ? (
                                                <Image
                                                    src={step.media.src!}
                                                    alt={step.media.alt || ""}
                                                    fill
                                                    className={step.media.objectFit === "contain" ? "object-contain p-4 drop-shadow-md" : "object-cover"}
                                                />
                                            ) : (
                                                <video
                                                    src={step.media.src}
                                                    poster={step.media.poster}
                                                    autoPlay
                                                    loop
                                                    muted
                                                    playsInline
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Lado del Texto */}
                                <div className="w-full lg:w-1/2 flex flex-col justify-center">
                                    <div className={`relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full border mb-6 shadow-md bg-[#f0f5f0] ${index === 1 ? "border-[#2a8a7a] text-[#2a8a7a]" : index === 2 ? "border-[#dd4444] text-[#dd4444]" : index === 3 ? "border-[#e8b800] text-[#e8b800]" : "border-[#3a7a4a] text-[#3a7a4a]"}`}>
                                        <Icon className="w-6 h-6" />
                                    </div>

                                    <h4 className="text-3xl md:text-4xl font-serif text-[#1a3a2a] mb-4">
                                        {step.title}
                                    </h4>

                                    <p className="text-lg text-[#556655] mb-8 leading-relaxed">
                                        {step.description}
                                    </p>

                                    <ul className="space-y-3">
                                        {step.features.map((feature, i) => (
                                            <li key={i} className="flex items-center text-[#1a3a2a] font-medium">
                                                <svg className={`w-5 h-5 mr-3 flex-shrink-0 ${index === 1 ? "text-[#2a8a7a]" : index === 2 ? "text-[#dd4444]" : index === 3 ? "text-[#e8b800]" : "text-[#3a7a4a]"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                            </div>
                        );
                    })}
                </div>

            </div>
        </section>
    );
}
