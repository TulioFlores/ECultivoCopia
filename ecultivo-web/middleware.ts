import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// 1. Define qué rutas son protegidas y cuáles son públicas
const protectedRoutes = ['/home', '/planta', '/analytics', '/profile', '/notifications'];
const publicRoutes = ['/login', '/signup', '/'];

export function middleware(request: NextRequest) {
  // 2. Intentar obtener el token de las cookies
  const token = request.cookies.get('token')?.value;

  // 3. Obtener la ruta actual
  const { pathname } = request.nextUrl;

  // 4. Lógica de Redirección
  
  // Si la ruta es protegida y NO hay token, redirigir a login
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Si hay token e intenta entrar a login/signup, redirigir a home
  const isPublicAuthRoute = ['/login', '/signup'].includes(pathname);
  if (isPublicAuthRoute && token) {
    return NextResponse.redirect(new URL('/home', request.url));
  }

  return NextResponse.next();
}

// Opcional: Configurar en qué rutas se debe ejecutar el middleware
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|logo_ecultivo.svg).*)'],
};
