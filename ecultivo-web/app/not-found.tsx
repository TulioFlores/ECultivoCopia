import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#F0FDF9] p-8 text-center">
      <div className="mx-auto max-w-md rounded-3xl bg-white p-10 shadow-lg">
        <div className="mb-6 inline-flex items-center justify-center rounded-full bg-green-100 p-6">
          <span className="text-6xl text-green-500">🌱</span>
        </div>
        <h1 className="text-5xl font-bold text-green-800">404</h1>
        <p className="mt-3 text-lg font-semibold text-gray-700">Page not found</p>
        <p className="mt-2 text-sm text-gray-500">Looks like this plant has wandered off! La página no existe.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-emerald-600 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-700">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
