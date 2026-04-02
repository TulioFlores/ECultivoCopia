"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation'; // Cambiamos expo-router por next/navigation
import { ArrowLeft, Info } from 'lucide-react';

// Ajusta estas importaciones según la estructura real de tus carpetas web
import { MoistureCard } from '@/components/AnalyticsScreen/MoistureCard';
import { SoilTemp } from '@/components/AnalyticsScreen/SoilTemp';
import { Luminosidad } from '@/components/AnalyticsScreen/Luminosidad';
import { HumAire } from '@/components/AnalyticsScreen/HumAire';
import { RangoTiempo, TimeRangeOption } from '@/components/AnalyticsScreen/RangoTiempo';

export default function AnalyticsScreen() {
  const [globalRange, setGlobalRange] = useState<TimeRangeOption>('30d');
  const router = useRouter();
  const macAddress = '24:0A:C4:00:01:10'; 

  return (
    // Reemplazamos View principal por div y usamos min-h-screen
    <div className="min-h-screen bg-(--color-gray-50) flex flex-col">

      {/* --- HEADER FIJO --- */}
      <header className="sticky top-0 bg-white p-4 border-b border-(--color-gray-200) shadow-sm flex justify-between items-center z-10">
        
        {/* Botón de volver */}
        <button 
          onClick={() => router.back()} 
          className="flex items-center text-(--color-gray-700) hover:text-(--color-gray-900) transition-colors cursor-pointer group"
        >
          {/* El grupo permite que el ícono reaccione al hover del botón completo */}
          <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          <span className="ml-2 font-medium">Volver</span>
        </button>

        {/* Título Central */}
        <div className="text-center hidden sm:block">
          <h1 className="text-xl font-bold text-(--color-gray-800)">Datos de Sensores</h1>
          <h2 className="text-sm text-(--color-gray-500)">Monstera Deliciosa</h2>
        </div>

        {/* Indicador Live */}
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-(--color-primary-green-500) animate-pulse mr-2" />
          <span className="text-(--color-primary-green-600) font-bold text-xs uppercase">Live</span>
        </div>
      </header>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <main className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full pb-10">

        {/* Título en móvil (Se oculta en desktop donde el header tiene espacio) */}
        <div className="sm:hidden mb-6">
          <h1 className="text-2xl font-bold text-(--color-gray-800)">Datos de Sensores</h1>
          <h2 className="text-sm text-(--color-gray-500)">Monstera Deliciosa</h2>
        </div>

        {/* SELECCIÓN DE RANGO DE TIEMPO */}
        <RangoTiempo
          currentRange={globalRange} 
          onRangeChange={setGlobalRange}
        />

        {/* GRID DE TARJETAS */}
        {/* 👇 MEJORA WEB: Usamos CSS Grid en lugar de flex-wrap. Es más limpio y moderno */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* 1. HUMEDAD SUELO */}
          <MoistureCard macAddress={macAddress} rango={globalRange} />

          {/* 2. TEMP SUELO */}
          <SoilTemp macAddress={macAddress} rango={globalRange} />

          {/* 3. LUZ (Barras) */}
          <Luminosidad macAddress={macAddress} rango={globalRange} />

          {/* 4. HUMEDAD AIRE*/}
          <HumAire macAddress={macAddress} rango={globalRange} />

        </div>

        {/* --- FOOTER INFO --- */}
        {/* Usamos tu paleta `tech-wifi` para reemplazar el azul duro por un diseño de marca */}
        <div className="bg-(--color-tech-wifi-bg) border border-(--color-tech-wifi-icon)/20 p-4 rounded-xl flex items-start gap-3 mt-8">
          <Info size={20} className="text-(--color-tech-wifi-icon) shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-(--color-tech-wifi-icon) font-bold mb-1">Understanding Your Data</h3>
            <p className="text-(--color-gray-600) text-sm leading-relaxed">
              Charts show historical trends to help you optimize plant care. Green zones indicate optimal ranges.
            </p>
          </div>
        </div>

      </main>
    </div>
  );
}