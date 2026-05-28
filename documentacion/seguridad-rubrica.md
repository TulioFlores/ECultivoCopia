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

