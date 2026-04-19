'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface LegalSectionProps {
  title: string;
  children: React.ReactNode;
}

export const LegalSection = ({ title, children }: LegalSectionProps) => (
  <section className="mb-8">
    <h2 className="text-xl font-bold text-content-main mb-4 flex items-center gap-2">
      <div className="w-1.5 h-6 bg-brand-main rounded-full" />
      {title}
    </h2>
    <div className="text-content-muted leading-relaxed space-y-4">
      {children}
    </div>
  </section>
);

interface LegalLayoutProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export const LegalLayout = ({ title, lastUpdated, children }: LegalLayoutProps) => {
  return (
    <main className="min-h-screen bg-bg-main py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Botón Volver */}
        <Link 
          href="/signup" 
          className="inline-flex items-center gap-2 text-brand-main font-medium hover:opacity-80 transition-all mb-8 group"
        >
          <ArrowLeft size={20} className="transition-transform group-hover:-translate-x-1" />
          Volver al registro
        </Link>

        {/* Encabezado */}
        <header className="bg-surface p-8 rounded-3xl border border-outline-subtle shadow-sm mb-8 transition-colors">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-content-main tracking-tight mb-2">
            {title}
          </h1>
          <p className="text-content-muted text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-outline-strong" />
            Última actualización: {lastUpdated}
          </p>
        </header>

        {/* Contenido principal */}
        <div className="bg-surface p-8 sm:p-12 rounded-3xl border border-outline-subtle shadow-sm transition-colors">
          <div className="prose prose-slate max-w-none">
            {children}
          </div>
        </div>

        {/* Pie de página legal */}
        <footer className="mt-12 text-center text-content-muted text-xs">
          <p>© {new Date().getFullYear()} ECultivo. Todos los derechos reservados.</p>
        </footer>
      </div>
    </main>
  );
};
