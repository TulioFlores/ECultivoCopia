import Link from "next/link";

type NavbarProps = {
  activeRoute?: "inicio" | "planta" | "analytics";
};

export default function Navbar({ activeRoute = "inicio" }: NavbarProps) {
  return (
    <header className="w-full bg-white border-b border-gray-100 shadow-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3 md:px-8">
        <Link href="/" className="text-2xl font-extrabold text-emerald-800">ECultivo</Link>

        <nav className="hidden space-x-6 md:flex md:items-center">
          <Link href="/" className={`text-sm font-medium ${activeRoute === "inicio" ? "text-emerald-700" : "text-gray-600 hover:text-emerald-700"}`}>
            Inicio
          </Link>
          <Link href="/planta" className={`text-sm font-medium ${activeRoute === "planta" ? "text-emerald-700" : "text-gray-600 hover:text-emerald-700"}`}>
            Planta
          </Link>
          <Link href="/analytics" className={`text-sm font-medium ${activeRoute === "analytics" ? "text-emerald-700" : "text-gray-600 hover:text-emerald-700"}`}>
            Sensores
          </Link>
        </nav>

        <div className="md:hidden text-gray-600">☰</div>
      </div>
    </header>
  );
}
