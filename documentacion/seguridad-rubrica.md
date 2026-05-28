# Seguridad del proyecto Ecultivo

Este documento resume como el proyecto cumple los puntos de seguridad solicitados en la rubrica. Se ira actualizando punto por punto conforme se revisen o implementen los controles.

## 1. Cookies protegidas: Secure, HttpOnly y SameSite=Strict

**Estado:** Cumple.

El backend configura las cookies propias del sistema con los atributos de seguridad requeridos:

- `Secure`: activo cuando el entorno esta en produccion o cuando `FRONTEND_URL` usa HTTPS.
- `HttpOnly`: evita que JavaScript del navegador pueda leer las cookies.
- `SameSite=Strict`: evita que las cookies se envien en solicitudes iniciadas desde otros sitios, reduciendo el riesgo de CSRF.

Las cookies protegidas por esta configuracion son:

| Cookie | Uso | Secure | HttpOnly | SameSite |
| --- | --- | --- | --- | --- |
| `token` | Sesion autenticada con JWT | Si | Si | Strict |
| `usuarioId` | Identificador auxiliar de usuario | Si | Si | Strict |
| `dispositivoId` | Identificador auxiliar de dispositivo | Si | Si | Strict |

La configuracion principal se encuentra en:

```ts
const getCookieOptions = () => ({
  secure: shouldUseSecureCookies(),
  sameSite: 'strict' as const,
  maxAge: 24 * 60 * 60 * 1000,
  domain: getSharedCookieDomain()
});
```

Y las cookies se crean con `httpOnly: true`:

```ts
res.cookie('token', token, { ...cookieOptions, httpOnly: true });
res.cookie('usuarioId', user.id, { ...cookieOptions, httpOnly: true });
res.cookie('dispositivoId', firstDeviceId, { ...cookieOptions, httpOnly: true });
```

Archivo relacionado:

- `backend/src/controllers/auth.controller.ts`

### Caso especial: Google OAuth

Antes, el flujo de Google OAuth usaba una cookie temporal llamada `google_oauth_state` con `SameSite=Lax`. Esto era funcional para la redireccion desde Google, pero no cumplia estrictamente con el requisito de que las cookies usen `SameSite=Strict`.

Para evitar esa excepcion, se elimino la cookie `google_oauth_state`. Ahora el parametro `state` de OAuth se genera con un valor firmado mediante HMAC y con expiracion de 10 minutos. En el callback de Google, el backend valida que:

- el `state` no haya sido alterado;
- la firma HMAC sea valida;
- el `state` no haya expirado.

Con este cambio, Google OAuth ya no depende de una cookie temporal `Lax`, por lo que las cookies propias del sistema pueden mantenerse con `SameSite=Strict`.

Despues de validar el callback de Google, el backend redirige a una pagina intermedia del frontend:

```txt
/auth/oauth-complete
```

Esta pagina realiza una navegacion interna hacia `/home`. Esto evita depender de una redireccion inmediata desde Google hacia una ruta protegida, caso en el que algunos navegadores pueden no enviar todavia la cookie `SameSite=Strict` durante la misma cadena de redirecciones externas.

Variable requerida para este flujo:

```env
OAUTH_STATE_SECRET=clave_larga_aleatoria
```

Ejemplo para generar una clave:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Condiciones para cumplir en despliegue

Para que el atributo `Secure` aplique correctamente, el backend debe ejecutarse en produccion o con `FRONTEND_URL` apuntando a HTTPS.

Configuracion recomendada:

```env
NODE_ENV=production
FRONTEND_URL=https://tu-dominio.com
OAUTH_STATE_SECRET=clave_larga_aleatoria
```

### Configuracion pendiente en servidor

Para que el login con Google funcione en el servidor, el contenedor `api` debe recibir las variables de OAuth desde `backend/.env`. El archivo `docker-compose.yml` ya carga ese archivo mediante:

```yaml
env_file:
  - backend/.env
```

Por lo tanto, en el servidor se deben configurar estas variables dentro de `backend/.env`:

```env
GOOGLE_CLIENT_ID=cliente_de_google
GOOGLE_CLIENT_SECRET=secreto_de_google
GOOGLE_REDIRECT_URI=https://api.ecultivo.xyz/api/auth/google/callback
OAUTH_STATE_SECRET=clave_larga_aleatoria
```

La URL `GOOGLE_REDIRECT_URI` debe coincidir exactamente con la URL autorizada en Google Cloud Console. En el despliegue contenerizado actual, Caddy expone el backend por HTTPS en `https://api.ecultivo.xyz`, por lo que el callback esperado del backend es:

```txt
https://api.ecultivo.xyz/api/auth/google/callback
```

Si el callback se maneja pasando primero por el frontend y sus rewrites de Next.js, entonces la URL autorizada debe ser la del frontend con la misma ruta `/api/auth/google/callback`. Lo importante es que el valor configurado en `GOOGLE_REDIRECT_URI` y el valor registrado en Google sean identicos.

## 2. Utilizacion de tokens para autenticacion JWT

**Estado:** Cumple.

El proyecto utiliza tokens JWT para autenticar sesiones de usuario. Cuando el usuario inicia sesion con correo y contrasena, o mediante Google OAuth, el backend genera un JWT firmado y lo entrega al navegador en la cookie segura `token`.

El token contiene la identidad minima necesaria para la sesion:

```ts
{ id: user.id, email: user.email }
```

La sesion tiene expiracion configurada:

```ts
{ expiresIn: '24h' }
```

Los tokens se validan en el middleware de autenticacion antes de permitir el acceso a rutas protegidas:

```ts
const decoded = jwt.verify(token, getJwtSecret());
```

Archivos relacionados:

- `backend/src/controllers/auth.controller.ts`
- `backend/src/middlewares/auth.middleware.ts`
- `backend/src/config/jwt.ts`

### Llave JWT obligatoria

El backend ya no usa una clave temporal o fallback inseguro. La funcion centralizada `getJwtSecret()` exige que exista la variable de entorno `JWT_SECRET`:

```ts
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET no esta configurado');
  }

  return secret;
};
```

Esto evita que el sistema firme o valide tokens con una clave debil conocida. Si `JWT_SECRET` no esta configurado, el backend rechaza la operacion en lugar de usar un valor por defecto inseguro.

Variable requerida:

```env
JWT_SECRET=clave_larga_aleatoria
```

Ejemplo para generar una clave:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('base64'))"
```

### Transporte del JWT

El JWT se transporta en una cookie protegida:

| Cookie | Secure | HttpOnly | SameSite |
| --- | --- | --- | --- |
| `token` | Si | Si | Strict |

Esto reduce el riesgo de robo de token por JavaScript malicioso y evita que la cookie se envie en solicitudes cross-site.
