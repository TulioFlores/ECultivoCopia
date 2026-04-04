import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { FaGithub, FaXTwitter, FaLinkedin } from "react-icons/fa6"; // Íconos de marca actualizados

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-container">
      <div className="footer-grid">
        {/* Columna 1: Marca y Descripción */}
        <div className="flex flex-col">
          <Link href="/" className="navbar-brand">
            <Image 
              src="/logo_ecultivo.svg" 
              alt="Logo ECultivo" 
              width={32} 
              height={32} 
              className="navbar-logo" 
            />
            <span className="navbar-brand-name">ECultivo</span>
          </Link>
          <p className="footer-brand-desc">
            Monitorización inteligente y precisa para el cuidado de tus cultivos. 
            Tecnología y datos en tiempo real al alcance de tu mano.
          </p>
          
          {/* Redes Sociales */}
          <div className="flex gap-4 mt-6">
            <a href="#" aria-label="X (Twitter)" className="footer-social-link">
              <FaXTwitter size={20} />
            </a>
            <a href="#" aria-label="GitHub" className="footer-social-link">
              <FaGithub size={20} />
            </a>
            <a href="#" aria-label="LinkedIn" className="footer-social-link">
              <FaLinkedin size={20} />
            </a>
            <a href="mailto:contacto@ecultivo.com" aria-label="Email" className="footer-social-link">
              <Mail size={20} />
            </a>
          </div>
        </div>

        {/* Columna 2: Producto */}
        <div>
          <h3 className="footer-heading">Producto</h3>
          <nav className="footer-link-list">
            <Link href="/caracteristicas" className="footer-link">Características</Link>
            <Link href="/sensores" className="footer-link">Sensores</Link>
            <Link href="/precios" className="footer-link">Precios</Link>
            <Link href="/casos-de-uso" className="footer-link">Casos de Uso</Link>
          </nav>
        </div>

        {/* Columna 3: Recursos */}
        <div>
          <h3 className="footer-heading">Recursos</h3>
          <nav className="footer-link-list">
            <Link href="/documentacion" className="footer-link">Documentación</Link>
            <Link href="/blog" className="footer-link">Blog</Link>
            <Link href="/soporte" className="footer-link">Soporte</Link>
            <Link href="/api" className="footer-link">API Referencia</Link>
          </nav>
        </div>

        {/* Columna 4: Compañía */}
        <div>
          <h3 className="footer-heading">Compañía</h3>
          <nav className="footer-link-list">
            <Link href="/nosotros" className="footer-link">Sobre Nosotros</Link>
            <Link href="/contacto" className="footer-link">Contacto</Link>
            <Link href="/privacidad" className="footer-link">Privacidad</Link>
            <Link href="/terminos" className="footer-link">Términos</Link>
          </nav>
        </div>
      </div>

      {/* Barra Inferior */}
      <div className="footer-bottom">
        <p className="footer-copyright">
          &copy; {currentYear} ECultivo. Todos los derechos reservados.
        </p>
        
        <div className="footer-bottom-links">
          <Link href="/privacidad" className="footer-link">
            Aviso de Privacidad
          </Link>
          <Link href="/terminos" className="footer-link">
            Términos de Servicio
          </Link>
        </div>
      </div>
    </footer>
  );
}