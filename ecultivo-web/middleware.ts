import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  try {
    // 1. Obtener el token de forma segura
    const token = request.cookies.get('token')?.value;
    const { pathname } = request.nextUrl;

    // 2. Definir rutas
    const protectedRoutes = ['/home', '/planta', '/analytics', '/profile', '/notifications', '/doctor-ebee'];
    const authRoutes = ['/login', '/signup'];

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
    const isAuthRoute = authRoutes.includes(pathname);

    // 3. Lógica de Redirección
    if (isProtectedRoute && !token) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }

    if (isAuthRoute && token) {
      const url = request.nextUrl.clone();
      url.pathname = '/home';
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  } catch (error) {
    console.error('Middleware Error:', error);
    return NextResponse.next();
  }
}

// Configuración del matcher optimizada
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - any file with an extension (svg, png, jpg, js, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
