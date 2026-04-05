"use client";

import { Cpu, Wifi, Smartphone, Droplets } from "lucide-react";

const steps = [
    {
        id: 1,
        title: "Instalación Plug & Play",
        description: "Coloca el módulo central en tu huerto y entierra los sensores en la zona radicular. Gracias a su panel solar integrado, el sistema es 100% autónomo y no requiere de complejas instalaciones eléctricas.",
        icon: Cpu,
        features: ["Microcontrolador ESP32", "Energía solar continua", "Sensores de alta precisión"],
        imageText: "[Render del dispositivo en la tierra con panel solar]"
    },
    {
        id: 2,
        title: "Conexión a la Nube",
        description: "El módulo recopila datos críticos como humedad del suelo, temperatura y pH, enviándolos de forma segura a través de Wi-Fi a nuestros servidores. Los datos se almacenan y procesan en tiempo real.",
        icon: Wifi,
        features: ["Base de datos TimescaleDB", "Servidor seguro (VPS)", "Sincronización instantánea"],
        imageText: "[Animación abstracta de datos subiendo a la nube]"
    },
    {
        id: 3,
        title: "Monitoreo en tu Bolsillo",
        description: "Accede a la aplicación móvil desde cualquier lugar. Visualiza el estado de tus plantas mediante gráficas intuitivas, recibe alertas tempranas y toma decisiones informadas antes de que tus cultivos sufran estrés.",
        icon: Smartphone,
        features: ["App multiplataforma", "Gráficas históricas", "Alertas personalizables"],
        imageText: "[Mockup del celular mostrando la App en React Native]"
    },
    {
        id: 4,
        title: "Riego Inteligente y Ahorro",
        description: "El sistema automatiza la apertura de válvulas solo cuando la tierra realmente lo necesita. Evita el desperdicio de agua, previene la pudrición de raíces y maximiza la eficiencia de tu huerto.",
        icon: Droplets,
        features: ["Ahorro hídrico significativo", "Prevención de enfermedades", "Crecimiento óptimo"],
        imageText: "[Render de gotas de agua o plantas saludables]"
    }
];

export default function HowItWorks() {
    return (
        <section className="py-24 bg-white overflow-hidden" id="como-funciona">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">

                {/* Encabezado */}
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <h2 className="text-sm font-bold tracking-widest text-gray-500 uppercase mb-3">
                        El Proceso
                    </h2>
                    <h3 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-4">
                        Cómo funciona Smart ECultivo
                    </h3>
                    <p className="text-lg text-gray-600">
                        Desde la lectura del subsuelo hasta la pantalla de tu celular. Hemos diseñado un ecosistema donde la tecnología trabaja para la naturaleza.
                    </p>
                </div>

                {/* Pasos en Zig-Zag */}
                <div className="space-y-24">
                    {steps.map((step, index) => {
                        const isEven = index % 2 === 1;
                        const Icon = step.icon;

                        return (
                            <div
                                key={step.id}
                                className={`flex flex-col gap-10 lg:gap-16 items-center ${isEven ? "lg:flex-row-reverse" : "lg:flex-row"
                                    }`}
                            >

                                {/* Lado de la Imagen */}
                                <div className="w-full lg:w-1/2">
                                    <div className="relative aspect-[4/3] rounded-3xl bg-gray-100 overflow-hidden shadow-lg border border-gray-200 group">
                                        {/* Número de paso flotante gigante */}
                                        <div className="absolute -top-6 -left-6 text-[12rem] font-black text-gray-200/50 leading-none z-0 pointer-events-none select-none">
                                            {step.id}
                                        </div>

                                        {/* Placeholder para la imagen real */}
                                        <div className="absolute inset-0 flex items-center justify-center text-center p-8 text-gray-500 z-10 group-hover:scale-105 transition-transform duration-700">
                                            {step.imageText}
                                            {/* Aquí irá el componente <Image /> */}
                                        </div>
                                    </div>
                                </div>

                                {/* Lado del Texto */}
                                <div className="w-full lg:w-1/2 flex flex-col justify-center">
                                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gray-900 text-white mb-6 shadow-md">
                                        <Icon className="w-6 h-6" />
                                    </div>

                                    <h4 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                                        {step.title}
                                    </h4>

                                    <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                                        {step.description}
                                    </p>

                                    <ul className="space-y-3">
                                        {step.features.map((feature, i) => (
                                            <li key={i} className="flex items-center text-gray-700 font-medium">
                                                <svg className="w-5 h-5 text-gray-900 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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