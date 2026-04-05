import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { FaGithub, FaXTwitter, FaLinkedin } from "react-icons/fa6"; // Íconos de marca actualizados

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-white border-t border-gray-200 pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-10">
        {/* Columna 1: Marca y Descripción */}
        <div className="flex flex-col">
          <Link href="/" className="flex items-center gap-2 mb-4">
            <Image 
              src="/logo_ecultivo.svg" 
              alt="Logo ECultivo" 
              width={32} 
              height={32} 
              className="object-contain" 
            />
            <span className="font-extrabold text-2xl tracking-tighter uppercase text-gray-900">ECultivo</span>
          </Link>
          <p className="text-sm text-gray-600 leading-relaxed max-w-xs">
            Monitorización inteligente y precisa para el cuidado de tus cultivos. 
            Tecnología y datos en tiempo real al alcance de tu mano.
          </p>
          
          {/* Redes Sociales */}
          <div className="flex gap-4 mt-6">
            <a href="#" aria-label="X (Twitter)" className="text-gray-600 hover:text-gray-900 hover:-translate-y-1 transition-all duration-200 flex items-center justify-center">
              <FaXTwitter size={20} />
            </a>
            <a href="#" aria-label="GitHub" className="text-gray-600 hover:text-gray-900 hover:-translate-y-1 transition-all duration-200 flex items-center justify-center">
              <FaGithub size={20} />
            </a>
            <a href="#" aria-label="LinkedIn" className="text-gray-600 hover:text-gray-900 hover:-translate-y-1 transition-all duration-200 flex items-center justify-center">
              <FaLinkedin size={20} />
            </a>
            <a href="mailto:contacto@ecultivo.com" aria-label="Email" className="text-gray-600 hover:text-gray-900 hover:-translate-y-1 transition-all duration-200 flex items-center justify-center">
              <Mail size={20} />
            </a>
          </div>
        </div>

        {/* Columna 2: Producto */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 tracking-wider uppercase mb-5">Producto</h3>
          <nav className="flex flex-col gap-3">
            <Link href="/caracteristicas" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Características</Link>
            <Link href="/sensores" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Sensores</Link>
            <Link href="/precios" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Precios</Link>
            <Link href="/casos-de-uso" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Casos de Uso</Link>
          </nav>
        </div>

        {/* Columna 3: Recursos */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 tracking-wider uppercase mb-5">Recursos</h3>
          <nav className="flex flex-col gap-3">
            <Link href="/documentacion" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Documentación</Link>
            <Link href="/blog" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Blog</Link>
            <Link href="/soporte" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Soporte</Link>
            <Link href="/api" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">API Referencia</Link>
          </nav>
        </div>

        {/* Columna 4: Compañía */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 tracking-wider uppercase mb-5">Compañía</h3>
          <nav className="flex flex-col gap-3">
            <Link href="/nosotros" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Sobre Nosotros</Link>
            <Link href="/contacto" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Contacto</Link>
            <Link href="/privacidad" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Privacidad</Link>
            <Link href="/terminos" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">Términos</Link>
          </nav>
        </div>
      </div>

      {/* Barra Inferior */}
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-600">
          &copy; {currentYear} ECultivo. Todos los derechos reservados.
        </p>
        
        <div className="flex gap-6">
          <Link href="/privacidad" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">
            Aviso de Privacidad
          </Link>
          <Link href="/terminos" className="text-sm text-gray-600 hover:text-gray-900 hover:translate-x-1 transition-all duration-200 w-fit">
            Términos de Servicio
          </Link>
        </div>
      </div>
    </footer>
  );
}