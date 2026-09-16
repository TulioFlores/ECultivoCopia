import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export default function ComprarPage() {
    return (
        <main className="min-h-dvh bg-[#f0f5f0] text-[#1a3a2a] px-6 py-8 md:px-12 md:py-10">
            <header className="mx-auto flex max-w-7xl items-center justify-between">
                <Link href="/" className="flex items-center gap-3">
                    <Image src="/logo_ecultivo.svg" alt="ECultivo" width={38} height={38} />
                    <span className="font-serif text-2xl">ECultivo</span>
                </Link>
                <Link href="/" className="flex items-center gap-2 text-sm font-semibold hover:text-[#3a7a4a]">
                    <ArrowLeft size={17} /> Volver
                </Link>
            </header>

            <section className="mx-auto flex min-h-[calc(100dvh-7rem)] max-w-4xl flex-col justify-center py-16">
                <p className="mb-5 text-xs font-bold uppercase tracking-[0.28em] text-[#e8b800]">Próximamente</p>
                <h1 className="max-w-3xl font-serif text-5xl leading-[0.98] tracking-tight md:text-7xl">
                    Estamos preparando las primeras unidades de ECultivo
                </h1>
                <p className="mt-7 max-w-2xl text-lg leading-relaxed text-[#556655] md:text-xl">
                    La compra en línea todavía no está disponible. Si te interesa adquirir un sistema, conocer la fecha de lanzamiento o solicitar una solución para tu cultivo, escríbenos y te atenderemos directamente.
                </p>
                <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                    <a href="mailto:contacto@ecultivo.com?subject=Interés%20en%20adquirir%20ECultivo" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1a3a2a] px-7 py-4 font-bold text-white transition-colors hover:bg-[#3a7a4a]">
                        <Mail size={19} /> Solicitar información
                    </a>
                    <Link href="/#diseños" className="inline-flex items-center justify-center rounded-full border border-[#3a7a4a]/40 px-7 py-4 font-semibold transition-colors hover:bg-[#e8f0e5]">
                        Ver diseños
                    </Link>
                </div>
            </section>
        </main>
    );
}
