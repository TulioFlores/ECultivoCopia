"use client";

import { Leaf, Building2, ArrowRight, Mail } from "lucide-react";
import Link from "next/link";

export default function CallToAction() {
    return (
        <section className="py-24 bg-[#f0f5f0] relative overflow-hidden" id="cta">
            {/* Fondo decorativo sutil */}
            <div className="absolute inset-0 bg-[#f2f5ed]" />
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-green-100/50 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">

                <div className="text-center mb-16">
                    <p className="text-xs font-bold tracking-[0.28em] text-[#dd4444] uppercase mb-4">04 — Siguiente paso</p>
                    <h2 className="text-4xl md:text-6xl font-serif text-[#1a3a2a] tracking-tight mb-4">
                        El futuro de tu cultivo empieza hoy
                    </h2>
                    <p className="text-lg text-[#557064] max-w-2xl mx-auto">
                        Elige la opción que mejor se adapte a tus necesidades y únete a la nueva era de la agricultura inteligente y sostenible.
                    </p>
                </div>

                {/* Grid con las dos opciones */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">

                    {/* Tarjeta 1: Adquisición Normal (B2C) */}
                    <div className="bg-gray-900 rounded-3xl p-8 md:p-12 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between">
                        {/* Círculo decorativo */}
                        <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-gray-800 rounded-full blur-2xl pointer-events-none" />

                        <div className="relative z-10">
                            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gray-800 text-green-400 mb-6">
                                <Leaf className="w-7 h-7" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-bold mb-4">
                                Kits Smart ECultivo
                            </h3>
                            <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                                Ideal para huertos urbanos, espacios educativos y pequeños agricultores. Compra directa de nuestros módulos pre-configurados.
                            </p>
                        </div>

                        <div className="relative z-10">
                            <Link href="/comprar" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-gray-900 hover:bg-gray-100 font-bold py-4 px-8 rounded-full transition-colors duration-200">
                                Adquirir Sistema
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <p className="text-sm text-gray-500 mt-4 font-medium">
                                Próximamente disponible en México.
                            </p>
                        </div>
                    </div>

                    {/* Tarjeta 2: Solución Personalizada (B2B / Gran Escala) */}
                    <div className="bg-[#e0eadb] rounded-3xl p-8 md:p-12 text-[#123b29] shadow-xl border border-[#c9dac4] flex flex-col justify-between hover:border-[#5caf50] transition-colors duration-300">
                        <div>
                            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-green-50 text-green-600 mb-6 border border-green-100">
                                <Building2 className="w-7 h-7" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-bold mb-4">
                                Proyectos a Gran Escala
                            </h3>
                            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                                ¿Manejas hectáreas de cultivo? Diseñamos redes de sensores escalables, integración con sistemas de riego industriales y paneles de control a la medida.
                            </p>
                        </div>

                        <div>
                            <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gray-100 text-gray-900 hover:bg-gray-200 font-bold py-4 px-8 rounded-full transition-colors duration-200">
                                <Mail className="w-5 h-5" />
                                Contactar Ingeniería
                            </button>
                            <p className="text-sm text-gray-500 mt-4 font-medium">
                                Agenda una consultoría técnica gratuita.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
