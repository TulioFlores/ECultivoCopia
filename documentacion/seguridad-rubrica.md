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

## 3. Prevencion de inyecciones SQL, JavaScript u otro lenguaje ejecutable

**Estado:** Cumple.

El proyecto protege este punto con varias capas, no con una sola validacion aislada. La estrategia es:

- validar entrada antes de llegar a los controladores;
- usar consultas parametrizadas en base de datos;
- usar listas blancas cuando una parte dinamica no puede parametrizarse;
- validar IDs de rutas;
- evitar insercion de HTML arbitrario en el frontend;
- no usar ejecucion dinamica de codigo en el backend.

### Middleware global de entrada

Se agrego un middleware transversal en backend:

- `backend/src/middlewares/inputSecurity.middleware.ts`

Este middleware se aplica globalmente en:

- `backend/src/server.ts`

```ts
app.use(validateRequestInput);
```

El middleware revisa `req.query` y `req.body` para bloquear:

- claves peligrosas como `__proto__`, `prototype` y `constructor`, reduciendo riesgo de prototype pollution;
- bytes nulos;
- etiquetas y vectores comunes de XSS como `<script>`, `<iframe>`, `<object>`, `<embed>`, `<svg>`, `javascript:`, `vbscript:`, `data:text/html`;
- atributos ejecutables tipo `onerror=`, `onclick=`, etc.;
- patrones SQL evidentes en parametros de URL, como `UNION SELECT`, `DROP TABLE`, comentarios SQL y separadores `;`.

Fragmento principal:

```ts
const executablePatterns = [
  /<\s*script\b/i,
  /<\s*\/\s*script\s*>/i,
  /<\s*(iframe|object|embed|svg|math|meta|link)\b/i,
  /\bon[a-z]+\s*=/i,
  /\bjavascript\s*:/i,
  /\bvbscript\s*:/i,
  /\bdata\s*:\s*text\/html/i,
  /\0/
];
```

Las rutas con `multipart/form-data`, como carga de imagen de planta, tambien ejecutan `validateRequestInput` despues de `multer`, porque ahi `req.body` se llena despues de procesar el formulario:

```ts
router.post('/', authMiddleware, upload.single('photo'), validateRequestInput, registrarDispositivo);
```

### Validacion de parametros de ruta

Los IDs principales del sistema son UUID. Se agrego `validateUuidParam()` para rechazar parametros de ruta que no tengan formato UUID valido antes de llegar al controlador.

Ejemplos:

```ts
router.get('/:id', authMiddleware, validateUuidParam('id'), obtenerDetallesDispositivo);
router.get('/:dispositivoId/ultimas', validateUuidParam('dispositivoId'), obtenerUltimasLecturas);
router.patch('/:id/leido', validateUuidParam('id'), marcarLeida);
```

Archivos relacionados:

- `backend/src/routes/dispositivo.routes.ts`
- `backend/src/routes/sensor.routes.ts`
- `backend/src/routes/alerta.routes.ts`
- `backend/src/middlewares/inputSecurity.middleware.ts`

### Prevencion de SQL Injection

Las consultas a PostgreSQL usan parametros preparados mediante `pg`. Los valores del usuario no se concatenan directamente en el SQL:

```ts
const resultado = await db.query(query, [dispositivoId, usuarioId]);
```

Este patron se usa en modelos y controladores que consultan la base de datos, por ejemplo:

- `backend/src/models/User.model.ts`
- `backend/src/models/Dispositivo.model.ts`
- `backend/src/models/Sensor.model.ts`
- `backend/src/models/Alerta.model.ts`
- `backend/src/controllers/ai.controller.ts`

Cuando una parte del SQL no puede parametrizarse directamente, como nombres de columnas para graficas, se usa lista blanca. El controlador valida el codigo del sensor:

```ts
const columnaReal = mapeoColumnas[codigoSensorStr.toUpperCase()];
if (!columnaReal) {
  return res.status(400).json({
    success: false,
    mensaje: 'Codigo de sensor no valido'
  });
}
```

Y el modelo vuelve a validar que la columna pertenezca a una lista permitida antes de construir la consulta:

```ts
if (!columnasPermitidas.includes(columnaSensor)) {
  throw new Error('Columna de sensor no valida');
}
```

Con esto se evita que un usuario pueda enviar un nombre de columna malicioso para modificar la consulta.

### Prevencion de XSS e inyeccion JavaScript en frontend

El chatbot mostraba respuestas de IA usando `dangerouslySetInnerHTML`, lo cual podia permitir XSS si una respuesta contenia HTML o JavaScript malicioso.

Se reemplazo por una funcion que genera elementos React seguros. React escapa el texto por defecto, por lo que cadenas como `<script>` o atributos HTML no se ejecutan en el navegador.

Uso actual:

```tsx
<div>{renderSafeFormattedText(m.content)}</div>
```

Archivo relacionado:

- `ecultivo-web/components/Home/Chatbot.tsx`

Con este cambio se mantiene formato basico, como negritas, cursivas y saltos de linea, sin insertar HTML arbitrario en el DOM.

### Entradas del frontend

Los formularios e inputs del frontend se manejan como valores de React, por ejemplo mediante `value`, `onChange` y renderizado con llaves:

```tsx
{valor}
```

Cuando React renderiza un valor de texto de esta forma, escapa automaticamente caracteres especiales de HTML. Por ejemplo, si un usuario escribe:

```html
<script>alert('xss')</script>
```

React no lo interpreta como una etiqueta ejecutable; lo muestra como texto. El riesgo aparece cuando el proyecto inserta contenido manualmente en el DOM con APIs como:

```tsx
dangerouslySetInnerHTML
```

o:

```ts
element.innerHTML = valor
```

Por eso se elimino el uso de `dangerouslySetInnerHTML` del chatbot y se verifico que el codigo propio del frontend no use `innerHTML`, `eval()` ni `new Function()`.

Ademas, aunque el frontend escape el contenido, el backend no confia solamente en el navegador: el middleware global `validateRequestInput` tambien rechaza payloads con patrones ejecutables antes de que lleguen a los controladores.

### Limite: consola del navegador

La consola del navegador es un caso diferente: si el propio usuario pega codigo manualmente en DevTools, el navegador lo ejecuta con los permisos de esa sesion. Eso se conoce como Self-XSS y no se mitiga con validacion de inputs. Este caso se documenta y se cubre en el punto especifico de advertencia Self-XSS en consola.

### Verificacion

Se verifico que en el codigo propio del frontend y backend no quede uso de:

- `dangerouslySetInnerHTML`;
- `innerHTML`;
- `eval()`;
- `new Function()`.

Tambien se compilo backend y frontend con TypeScript:

```bash
npx.cmd tsc --noEmit
```

La compilacion paso sin errores en ambos proyectos.

## 4. Hashing o cifrado adecuado de contrasenas y claves de acceso

**Estado:** Cumple para contrasenas de usuario del sistema web. Las credenciales WiFi del ESP32 quedan identificadas como excepcion/mejora futura.

El backend no almacena contrasenas de usuario en texto plano. Las contrasenas se procesan con hashing usando `bcrypt`, que es el mecanismo adecuado para contrasenas porque permite verificar una contrasena ingresada sin necesitar recuperar la original.

### Donde se aplica

El hashing se aplica en los flujos principales de autenticacion:

- registro de usuario;
- inicio de sesion;
- cambio de contrasena;
- restablecimiento de contrasena;
- usuarios creados mediante Google OAuth.

En el registro y cambio de contrasena, el backend genera un hash antes de guardar:

```ts
const saltRounds = 10;
const passwordHashed = await bcrypt.hash(password_hash, saltRounds);
```

En el inicio de sesion, el backend no compara contra una contrasena en texto plano. Compara la contrasena enviada por el usuario contra el hash almacenado:

```ts
const isMatch = await bcrypt.compare(password, user.password_hash);
```

En restablecimiento de contrasena tambien se genera un nuevo hash antes de actualizar la base de datos:

```ts
const salt = await bcrypt.genSalt(10);
const passwordHashed = await bcrypt.hash(newPassword, salt);
await UserModel.actualizarPassword(decoded.id, passwordHashed);
```

La tabla de usuarios almacena el resultado en la columna:

```sql
password_hash TEXT NOT NULL
```

Archivos relacionados:

- `backend/src/controllers/user.controller.ts`
- `backend/src/controllers/auth.controller.ts`
- `backend/src/models/User.model.ts`
- `database/init.sql`

### Google OAuth

Cuando se crea un usuario por Google OAuth, el sistema no guarda una contrasena real recibida del proveedor. Genera una contrasena temporal aleatoria y guarda su hash:

```ts
const temporaryPasswordHash = await bcrypt.hash(
  crypto.randomBytes(32).toString('hex'),
  10
);
```

Esto evita que las cuentas OAuth queden con una clave fija, predecible o en texto plano.

### Credenciales WiFi del ESP32

El ESP32 recibe y guarda credenciales WiFi para poder reconectarse automaticamente. Esas credenciales no pueden protegerse con hashing porque el dispositivo necesita recuperar la contrasena original para conectarse a la red.

Actualmente el firmware guarda esas credenciales en `Preferences`:

```cpp
preferences.putString("ssid", ssid);
preferences.putString("pass", pass);
```

Por esa razon, este punto se considera cumplido para las contrasenas del sistema web, pero las credenciales WiFi del ESP32 quedan como excepcion tecnica y mejora futura. La medida profesional para cubrir esa excepcion seria activar NVS/Flash Encryption del ESP32 durante el proceso de compilacion y flasheo de firmware de produccion.

### Conclusion

El requisito se cumple para las contrasenas manejadas por el backend y la base de datos, ya que se aplica hashing con `bcrypt` y no se almacenan contrasenas de usuario en texto plano. Si se incluye dentro del alcance la contrasena WiFi almacenada localmente en el ESP32, entonces el punto debe considerarse parcialmente cubierto hasta aplicar cifrado de almacenamiento en el firmware de produccion.

## 5. Prevencion de falsificacion de solicitudes entre sitios CSRF

**Estado:** Cumple.

El proyecto usa cookies para la sesion autenticada, por lo que se implemento proteccion CSRF para las solicitudes que modifican estado. La defensa combina:

- cookies de sesion con `SameSite=Strict`;
- token CSRF firmado por el backend;
- envio del token en el encabezado `X-CSRF-Token`;
- validacion obligatoria en metodos `POST`, `PUT`, `PATCH` y `DELETE`;
- CORS restringido al frontend permitido.

### Emision del token CSRF

El backend expone un endpoint para emitir el token:

```txt
GET /api/csrf-token
```

Este endpoint genera un token firmado con HMAC y lo devuelve al frontend. Tambien lo guarda en una cookie segura:

```ts
res.cookie(CSRF_COOKIE_NAME, token, csrfCookieOptions());
res.status(200).json({ success: true, csrfToken: token });
```

La cookie CSRF usa:

```ts
{
  secure: shouldUseSecureCookies(),
  httpOnly: true,
  sameSite: 'strict'
}
```

Archivo relacionado:

- `backend/src/middlewares/csrf.middleware.ts`

Variable requerida:

```env
CSRF_SECRET=clave_larga_aleatoria
```

Ejemplo para generar una clave:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Validacion en backend

El middleware global `csrfProtection` permite metodos seguros como `GET`, `HEAD` y `OPTIONS`, pero valida token en metodos que cambian estado:

```ts
if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
  next();
  return;
}
```

Para `POST`, `PUT`, `PATCH` y `DELETE`, el backend exige:

- cookie `csrfToken`;
- encabezado `X-CSRF-Token`;
- coincidencia exacta entre cookie y encabezado;
- firma HMAC valida;
- token no expirado.

Si falta o no coincide, la solicitud se rechaza:

```ts
res.status(403).json({
  success: false,
  mensaje: 'Token CSRF invalido o ausente'
});
```

El middleware se registra antes de las rutas API:

```ts
app.get('/api/csrf-token', issueCsrfToken);
app.use(csrfProtection);
```

Archivo relacionado:

- `backend/src/server.ts`

### Uso en formularios y acciones del frontend

El frontend usa un helper centralizado:

- `ecultivo-web/lib/csrf.ts`

Este helper obtiene el token desde `/api/csrf-token` y lo agrega automaticamente al encabezado `X-CSRF-Token` en metodos inseguros:

```ts
headers.set('X-CSRF-Token', token);
```

Las acciones de formularios y botones que modifican estado usan `csrfFetch`, por ejemplo:

- login;
- registro;
- recuperar/restablecer contrasena;
- cerrar sesion;
- editar perfil;
- cambiar contrasena;
- registrar dispositivo/planta;
- cambiar imagen de planta;
- eliminar dispositivo;
- controlar actuadores;
- marcar notificaciones como leidas;
- chat con IA.

Archivos relacionados:

- `ecultivo-web/components/Login/LoginForm.tsx`
- `ecultivo-web/components/Signup/SignupForm.tsx`
- `ecultivo-web/components/Login/ForgotPasswordForm.tsx`
- `ecultivo-web/components/Login/ResetPasswordForm.tsx`
- `ecultivo-web/components/Navbar.tsx`
- `ecultivo-web/components/Profile/UserInfo.tsx`
- `ecultivo-web/components/Profile/ChangePasswordModal.tsx`
- `ecultivo-web/components/Home/AddPlantModal.tsx`
- `ecultivo-web/components/Planta/PlantaDetailCard.tsx`
- `ecultivo-web/app/notifications/page.tsx`

### Excepcion tecnica

La ruta:

```txt
POST /api/mediciones
```

queda excluida de CSRF porque no es un formulario ni una accion iniciada por navegador con sesion de usuario. Es una ruta de ingesta para dispositivos/mediciones. Aplicar CSRF ahi romperia el envio de datos de dispositivos que no participan en el flujo web de cookies y formularios.

### Verificacion

Se compilaron backend y frontend:

```bash
npx.cmd tsc --noEmit
```

Ambos proyectos compilaron sin errores.

## 6. Advertencia de ataques Self-XSS en consola del navegador

**Estado:** Cumple.

El proyecto muestra una advertencia global en la consola del navegador para prevenir ataques Self-XSS. Este tipo de ataque ocurre cuando un atacante convence al usuario de abrir DevTools y pegar codigo JavaScript manualmente. Como ese codigo se ejecuta dentro de la sesion del usuario, podria robar informacion, manipular la cuenta o realizar acciones autenticadas.

Para cubrir este punto, se agrego un componente cliente global:

- `ecultivo-web/components/Security/SelfXssWarning.tsx`

Este componente se carga desde el layout raiz de Next.js:

- `ecultivo-web/app/layout.tsx`

Por estar en el layout raiz, la advertencia aplica a toda la aplicacion y no depende de una pantalla especifica. Cuando el usuario abre la consola, el navegador muestra mensajes como:

```txt
ALTO
Esta consola es para desarrollo. Si alguien te pidio pegar codigo aqui, podria robar tu cuenta o tus datos.
No pegues ni ejecutes comandos que no entiendas. ECultivo nunca te pedira instrucciones por consola.
```

Fragmento implementado:

```tsx
useEffect(() => {
  console.log(
    "%cALTO",
    "color:#d32f2f;font-size:44px;font-weight:800;line-height:1.2;"
  );
  console.log(
    "%cEsta consola es para desarrollo. Si alguien te pidio pegar codigo aqui, podria robar tu cuenta o tus datos.",
    "color:#d32f2f;font-size:16px;font-weight:700;"
  );
  console.log(
    "%cNo pegues ni ejecutes comandos que no entiendas. ECultivo nunca te pedira instrucciones por consola.",
    "color:#444;font-size:14px;"
  );
}, []);
```

### Alcance

Esta medida no impide tecnicamente que un usuario ejecute codigo desde DevTools, porque la consola del navegador esta bajo control del propio usuario. Su objetivo es advertir claramente del riesgo antes de que el usuario pegue instrucciones maliciosas. Por eso se considera una medida preventiva y de concientizacion, que es lo que solicita el punto de la rubrica.

## 7. Encabezados de seguridad para prevenir XSS y CSRF

**Estado:** Cumple.

El proyecto configura encabezados de seguridad tanto en el frontend Next.js como en el backend Express. Esto cubre la aplicacion web, las rutas de la API y las respuestas usadas por el navegador.

### Frontend Next.js

Los headers globales se definen en:

- `ecultivo-web/next.config.ts`

Se aplican a todas las rutas del frontend mediante:

```ts
async headers() {
  return [
    {
      source: '/:path*',
      headers: securityHeaders,
    },
  ];
}
```

Encabezados configurados:

| Header | Valor/estrategia | Proposito |
| --- | --- | --- |
| `Content-Security-Policy` | Politica restrictiva por origen | Reduce riesgo de XSS limitando scripts, imagenes, conexiones y recursos permitidos. |
| `X-Frame-Options` | `DENY` | Evita que la app se cargue dentro de iframes, reduciendo clickjacking. |
| `X-Content-Type-Options` | `nosniff` | Evita que el navegador interprete archivos con un tipo distinto al declarado. |
| `X-XSS-Protection` | `1; mode=block` | Header heredado solicitado por la rubrica para navegadores antiguos. |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limita informacion enviada en el encabezado `Referer`. |
| `Permissions-Policy` | Bloquea permisos sensibles por defecto | Reduce superficie de abuso de APIs del navegador como camara, microfono, pagos, USB y geolocalizacion. |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` | Obliga el uso de HTTPS en navegadores que ya visitaron el sitio por HTTPS. |

La politica CSP permite solamente los recursos que el proyecto necesita:

- scripts propios y `cdnjs.cloudflare.com` para Bodymovin/Lottie;
- estilos propios e inline necesarios por Next/Tailwind;
- imagenes propias, `data:`, `blob:` y Cloudinary;
- conexiones al backend principal, WebSocket/Socket.io y servicio ML configurados;
- bloqueo de `object-src`;
- bloqueo de `frame-ancestors`.

En produccion se agrega tambien:

```txt
upgrade-insecure-requests
```

Esto fuerza recursos inseguros a HTTPS en despliegue. No se aplica en desarrollo local para no romper llamadas a `http://localhost`.

### Backend Express

Los headers del backend se configuran en:

- `backend/src/server.ts`

Se usa `helmet`, que ya estaba instalado como dependencia del backend, para aplicar cabeceras defensivas:

```ts
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
      formAction: ["'none'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  referrerPolicy: {
    policy: 'no-referrer'
  },
  frameguard: {
    action: 'deny'
  }
}));
```

Ademas se configura explicitamente:

```ts
res.setHeader('X-XSS-Protection', '1; mode=block');
```

La API tambien restringe CORS. No permite cualquier origen con `*`; solo acepta los origenes derivados de `FRONTEND_URL`:

```ts
app.use(cors({
  origin: getAllowedOrigins(),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-ECultivo-Timestamp', 'X-ECultivo-Signature']
}));
```

Esto genera `Access-Control-Allow-Origin` solamente para el frontend permitido, mantiene `credentials: true` para cookies seguras y permite el encabezado `X-CSRF-Token` usado por la proteccion CSRF.

### Relacion con XSS y CSRF

Estos encabezados no sustituyen las demas defensas del proyecto; funcionan como capa adicional:

- XSS: CSP limita que scripts no autorizados se ejecuten o carguen desde dominios externos.
- CSRF: CORS restringido, cookies `SameSite=Strict` y token `X-CSRF-Token` trabajan juntos para impedir solicitudes no autorizadas desde otros sitios.
- Clickjacking: `X-Frame-Options` y `frame-ancestors 'none'` evitan que la app o la API se incrusten en iframes.
- HTTPS: HSTS refuerza el uso de HTTPS en despliegue con Caddy.

### Verificacion

Se compilaron backend y frontend:

```bash
npx.cmd tsc --noEmit
```

Ambos proyectos compilaron sin errores.

## 8. Aseguramiento de integridad de datos transmitidos o almacenados con hashing

**Estado:** Cumple.

El proyecto usa hashing y HMAC para comprobar que datos sensibles o de control no hayan sido alterados. La integridad se cubre en tres areas principales:

- mediciones transmitidas por ESP32;
- tokens de seguridad usados por frontend/backend;
- contrasenas almacenadas.

### Integridad de mediciones transmitidas

Las mediciones enviadas por el ESP32 ahora incluyen:

- `timestamp_ms`: marca temporal generada por el dispositivo;
- `signature`: firma HMAC-SHA256 del payload enviado.

El ESP32 firma el contenido antes de publicarlo por MQTT:

```cpp
String signature = hmacSha256Hex(timestampMs + "." + payload);
payload += ",\"signature\":\"" + signature + "\"}";
```

Archivos relacionados:

- `ESP32/espdesplegado.ino`
- `ESP32/esplocal.ino`
- `backend/simular-esp32.ts`
- `backend/simular-esp32-mqtt.ts`

El backend valida esa firma antes de procesar la medicion:

- `backend/src/utils/measurementIntegrity.ts`
- `backend/src/config/mqtt.ts`
- `backend/src/middlewares/measurementIntegrity.middleware.ts`
- `backend/src/routes/mediciones.routes.ts`

La validacion usa una llave compartida configurada por variable de entorno:

```env
MEASUREMENT_HMAC_SECRET=clave_larga_aleatoria
```

Ejemplo para generar la clave:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

El backend calcula nuevamente el HMAC con la misma llave y compara la firma recibida usando comparacion segura:

```ts
crypto
  .createHmac('sha256', getMeasurementHmacSecret())
  .update(`${timestamp}.${unsignedPayload}`)
  .digest('hex');
```

Si el payload se altera en transito, por ejemplo cambiando humedad, temperatura o `mac_address`, el HMAC calculado por el backend ya no coincide con la firma enviada por el ESP32 y la medicion se rechaza.

Esta validacion aplica a:

- mensajes MQTT recibidos en `cultivo/sensores`;
- endpoint HTTP `POST /api/mediciones`.

### Modo de compatibilidad

Para no romper inmediatamente los ESP32 ya desplegados, la validacion estricta se activa cuando existe:

```env
MEASUREMENT_HMAC_SECRET
```

Si esta variable no esta configurada, el backend sigue aceptando mediciones sin firma. Para considerar el punto completamente activo en despliegue, se debe:

1. configurar `MEASUREMENT_HMAC_SECRET` en `backend/.env`;
2. poner la misma clave en `MEASUREMENT_HMAC_SECRET` del firmware ESP32;
3. volver a flashear el ESP32;
4. reiniciar/reconstruir el backend.

### Integridad de tokens de seguridad

El proyecto tambien usa HMAC para proteger tokens de control:

- CSRF: el token emitido por `/api/csrf-token` se firma con HMAC-SHA256 usando `CSRF_SECRET`.
- Google OAuth: el parametro `state` se firma con HMAC-SHA256 usando `OAUTH_STATE_SECRET`.
- JWT: los tokens de sesion se firman con `JWT_SECRET`, por lo que el backend detecta si el contenido del token fue modificado.

Esto asegura que datos transmitidos como tokens de sesion, estado OAuth y token CSRF no puedan modificarse sin invalidar la firma.

### Integridad de datos almacenados

Para contrasenas almacenadas, el proyecto usa hashing con `bcrypt`:

```ts
const passwordHashed = await bcrypt.hash(password_hash, saltRounds);
```

La contrasena real no se almacena. En login o confirmacion de acciones sensibles, el backend verifica la entrada comparandola contra el hash:

```ts
const isMatch = await bcrypt.compare(password, user.password_hash);
```

Esto cubre la integridad y proteccion de contrasenas almacenadas, porque cualquier cambio directo al hash guardado impediria validar la contrasena original.

### Por que no se usa `data_hash` por cada medicion almacenada

No se agrego un hash persistente por cada fila de `perfiles_medicion` porque el proyecto genera muchas mediciones y ese campo tendria costo adicional de almacenamiento, escritura, calculo y mantenimiento. Ademas, un hash guardado en la misma base de datos que los valores no protege por si solo contra un atacante que pueda modificar ambos campos.

Para este proyecto, la medida mas util es validar la integridad antes de aceptar la medicion, usando HMAC con una clave que no viaja en el mensaje. Asi el backend rechaza datos alterados antes de guardarlos, sin cargar la hipertabla de mediciones con un hash adicional por fila.

### Verificacion

Se compilo el backend:

```bash
npx.cmd tsc --noEmit
```

La compilacion paso sin errores.

## 9. Transmision y almacenamiento seguro de datos con cifrado simetrico

**Estado:** Cumple, con `DATA_ENCRYPTION_KEY` configurada en el backend.

El proyecto cubre este punto en dos niveles:

- transmision segura mediante HTTPS/TLS en despliegue con Caddy;
- almacenamiento seguro mediante cifrado simetrico AES-256-GCM para datos personales de usuario.

### Transmision segura

En despliegue, Caddy expone la API por HTTPS. TLS usa cifrado simetrico durante la sesion segura despues del intercambio inicial de llaves, por lo que los datos transmitidos entre cliente y servidor viajan cifrados.

En el contenedor actual, Caddy publica el backend con:

```yaml
command: caddy reverse-proxy --from api.ecultivo.xyz --to api:3000
```

Esto permite demostrar transmision segura usando HTTPS en la version contenerizada.

### Almacenamiento seguro con AES-256-GCM

Se agrego cifrado simetrico en backend para datos personales de usuario:

- `nombre`;
- `apellido_paterno`;
- `apellido_materno`.

Archivo principal:

- `backend/src/utils/encryption.ts`

El cifrado usa:

```ts
crypto.createCipheriv('aes-256-gcm', getDataEncryptionKey(), iv)
```

AES-256-GCM protege confidencialidad e integridad del dato cifrado, porque ademas del texto cifrado genera un `authTag`. Si el valor cifrado se altera en la base de datos, el descifrado falla.

Los valores cifrados se guardan con prefijo:

```txt
enc:v1:
```

Esto permite distinguir datos ya cifrados de datos historicos en texto plano.

### Dónde se aplica

El cifrado y descifrado se centralizo en:

- `backend/src/models/User.model.ts`

Cuando se registra un usuario, se crea por Google OAuth o se actualiza el perfil, el backend cifra nombre y apellidos antes de guardar:

```ts
encryptText(nombre)
encryptText(apellidoPaterno)
encryptText(apellidoMaterno)
```

Cuando el backend lee el usuario, descifra esos campos antes de responder al frontend:

```ts
decryptUserPersonalData(resultado.rows[0])
```

Asi la logica del frontend no cambia: el usuario sigue viendo su nombre y apellidos normales, pero en la base de datos esos campos quedan cifrados.

### Migracion de datos existentes

Si `DATA_ENCRYPTION_KEY` esta configurada, al iniciar el backend se ejecuta una migracion ligera que cifra nombres y apellidos existentes que aun esten en texto plano:

```ts
if (isDataEncryptionConfigured()) {
  await UserModel.cifrarDatosPersonalesExistentes();
}
```

Esto evita que solo los usuarios nuevos queden protegidos.

### Variable requerida

El backend requiere una llave simetrica independiente:

```env
DATA_ENCRYPTION_KEY=clave_base64_de_32_bytes
```

Ejemplo para generarla:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

La llave debe mantenerse estable. Si se cambia despues de cifrar datos, el backend ya no podra descifrar los valores guardados con la llave anterior.

### Por que no se cifra el correo

El campo `email` se mantiene en texto claro porque el sistema lo usa para:

- iniciar sesion;
- validar unicidad con `UNIQUE`;
- buscar usuarios por correo;
- enviar correos de bienvenida y recuperacion.

Cifrarlo con AES-GCM aleatorio romperia busquedas y unicidad, porque el mismo correo produciria un ciphertext distinto cada vez. Para cifrar email sin romper busquedas se requeriria un diseno adicional con indice ciego HMAC o cifrado deterministico, lo cual no es necesario para cubrir este punto sin alterar la logica principal.

### Verificacion

Se compilo el backend:

```bash
npx.cmd tsc --noEmit
```

Tambien se verifico cifrado y descifrado local con AES-256-GCM:

```txt
{"encrypted":true,"decrypted":"Tulio"}
```

## 10. Implementacion de protocolos de transmision segura HTTPS con Docker

**Estado:** Cumple.

El proyecto usa HTTPS en su version contenerizada mediante Caddy como proxy inverso. Caddy recibe las conexiones externas por los puertos `80` y `443`, gestiona automaticamente TLS/SSL y redirige el trafico hacia el contenedor del backend.

Configuracion en:

- `docker-compose.yml`

Servicio relacionado:

```yaml
caddy:
  image: caddy:latest
  container_name: caddy_proxy
  restart: unless-stopped
  ports:
    - "80:80"
    - "443:443"
  volumes:
    - caddy_data:/data
    - caddy_config:/config
  command: caddy reverse-proxy --from api.ecultivo.xyz --to api:3000
  depends_on:
    - api
```

Con esta configuracion:

- el backend Node/Express corre dentro del contenedor `api` en el puerto interno `3000`;
- Caddy expone publicamente `https://api.ecultivo.xyz`;
- Caddy termina HTTPS/TLS y reenvia la solicitud al backend dentro de la red de Docker;
- los certificados se gestionan automaticamente por Caddy;
- los volumenes `caddy_data` y `caddy_config` conservan certificados y configuracion entre reinicios.

El backend tambien esta configurado para trabajar con cookies seguras cuando se usa HTTPS:

```env
NODE_ENV=production
FRONTEND_URL=https://tu-dominio.com
```

Y los encabezados de seguridad incluyen HSTS:

```txt
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

Esto refuerza el uso de HTTPS en navegadores que ya visitaron el sitio por canal seguro.

### Evidencia de cumplimiento

El punto se puede demostrar levantando la version contenerizada:

```bash
docker compose up -d
```

Y revisando los logs de Caddy:

```bash
docker compose logs -f caddy
```

La API publica esperada es:

```txt
https://api.ecultivo.xyz
```

### Alcance

Este punto cubre la transmision web entre navegador/frontend y backend/API mediante HTTPS. El trafico interno entre contenedores ocurre dentro de la red privada de Docker. MQTT por puerto `1883` no queda cubierto por HTTPS porque es otro protocolo; para MQTT seguro se requeriria MQTTS/TLS en el broker, lo cual pertenece a una mejora distinta.

## 11. Verificacion de autenticidad de datos con firmas digitales

**Estado:** Cumple, con `JWT_PRIVATE_KEY` y `JWT_PUBLIC_KEY` configuradas.

El proyecto ahora usa firmas digitales asimetricas para los JWT de sesion y recuperacion de contrasena. Esto permite verificar autenticidad: el backend firma los tokens con una llave privada y los valida con la llave publica correspondiente.

Antes, los JWT se firmaban con `JWT_SECRET`, que funciona para integridad con secreto compartido, pero no es una firma digital asimetrica. Para cubrir estrictamente este punto de la rubrica, se cambio el esquema a:

```txt
RS256
```

RS256 usa RSA con SHA-256:

- `JWT_PRIVATE_KEY`: firma tokens;
- `JWT_PUBLIC_KEY`: verifica tokens.

Archivo central:

- `backend/src/config/jwt.ts`

Configuracion implementada:

```ts
export const jwtSignOptions = {
  algorithm: 'RS256'
};

export const jwtVerifyOptions = {
  algorithms: ['RS256']
};
```

### Donde se aplica

Los tokens de sesion se firman con la llave privada:

```ts
jwt.sign(
  { id: user.id, email: user.email },
  getJwtPrivateKey(),
  { ...jwtSignOptions, expiresIn: '24h' }
);
```

Los tokens se verifican con la llave publica en el middleware de autenticacion:

```ts
jwt.verify(token, getJwtPublicKey(), jwtVerifyOptions);
```

Archivos relacionados:

- `backend/src/controllers/auth.controller.ts`
- `backend/src/middlewares/auth.middleware.ts`
- `backend/src/config/jwt.ts`

Tambien se aplica a tokens de recuperacion de contrasena, que se firman con RS256 y expiran en 1 hora.

### Variables requeridas

Se deben configurar dos variables en `backend/.env`:

```env
JWT_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----
JWT_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----
```

El backend acepta las llaves PEM con saltos de linea escapados como `\n`.

Comando para generar el par de llaves en formato listo para `.env`:

```bash
node -e "const {generateKeyPairSync}=require('crypto'); const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048}); console.log('JWT_PRIVATE_KEY='+privateKey.export({type:'pkcs8',format:'pem'}).toString().replace(/\n/g,'\\n')); console.log('JWT_PUBLIC_KEY='+publicKey.export({type:'spki',format:'pem'}).toString().replace(/\n/g,'\\n'));"
```

### Diferencia contra HMAC

El proyecto tambien usa HMAC para CSRF, OAuth state y mediciones del ESP32. Eso es correcto para integridad con secreto compartido, pero no es lo mismo que firma digital asimetrica.

La firma digital de este punto queda cubierta por JWT con RS256:

- solo quien tiene la llave privada puede emitir tokens validos;
- cualquiera con la llave publica configurada en el backend puede verificar que el token fue emitido por la llave privada correspondiente;
- si el contenido del token se modifica, la verificacion falla.

### Verificacion

Se compilo el backend:

```bash
npx.cmd tsc --noEmit
```

Tambien se probo localmente la firma y verificacion de un JWT con RSA temporal:

```txt
{"alg":"RS256","verified":true}
```

## 12. Autenticacion con servicios externos OAuth2, OpenID o SSO

**Estado:** Cumple.

El proyecto implementa autenticacion externa con Google usando OAuth2/OpenID Connect. El usuario puede iniciar sesion o registrarse con su cuenta de Google, y despues el backend crea una sesion propia mediante JWT.

### Frontend

El frontend tiene un boton reutilizable para iniciar autenticacion con Google:

- `ecultivo-web/components/UI/GoogleAuthButton.tsx`

Este boton apunta a:

```txt
/api/auth/google
```

o, si existe `NEXT_PUBLIC_API_URL`, directamente a:

```txt
${NEXT_PUBLIC_API_URL}/api/auth/google
```

Se usa en:

- `ecultivo-web/components/Login/LoginForm.tsx`
- `ecultivo-web/components/Signup/SignupForm.tsx`

Despues de completar OAuth, el backend redirige a:

```txt
/auth/oauth-complete
```

Y esa pantalla manda al usuario a:

```txt
/home
```

Archivo relacionado:

- `ecultivo-web/app/auth/oauth-complete/page.tsx`

### Backend

El backend expone las rutas:

```ts
router.get('/google', iniciarLoginGoogle);
router.get('/google/callback', callbackGoogle);
```

Archivo relacionado:

- `backend/src/routes/auth.routes.ts`

El flujo inicia en `iniciarLoginGoogle`, donde el backend redirige al usuario a Google:

```ts
res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
```

Los scopes solicitados son:

```txt
openid email profile
```

Esto cubre OpenID Connect porque se solicita `openid`, ademas de los datos basicos de perfil y correo.

En el callback, el backend:

- valida el `state` firmado;
- intercambia el `code` por token en Google;
- consulta el perfil en `https://www.googleapis.com/oauth2/v3/userinfo`;
- valida que el correo exista y este verificado;
- busca o crea el usuario local;
- emite la sesion interna con JWT y cookie segura.

Archivos relacionados:

- `backend/src/controllers/auth.controller.ts`
- `backend/src/models/User.model.ts`

### Proteccion del flujo OAuth

El parametro `state` no se guarda en una cookie `SameSite=Lax`. En su lugar, se firma con HMAC y expiracion:

```ts
const signature = signOAuthStatePayload(encodedPayload, secret);
return `${encodedPayload}.${signature}`;
```

En el callback se valida que:

- el `state` no haya sido alterado;
- la firma sea valida;
- no haya expirado.

Esto protege el flujo OAuth contra manipulacion del estado y mantiene compatibilidad con cookies `SameSite=Strict`.

### Variables requeridas

Para que el flujo funcione en el servidor se requieren:

```env
GOOGLE_CLIENT_ID=cliente_de_google
GOOGLE_CLIENT_SECRET=secreto_de_google
GOOGLE_REDIRECT_URI=https://api.ecultivo.xyz/api/auth/google/callback
OAUTH_STATE_SECRET=clave_larga_aleatoria
```

La URL de callback debe coincidir exactamente con la configurada en Google Cloud Console.

### Resultado

Con esta implementacion, el proyecto cumple el requisito de autenticacion con servicios externos porque permite autenticarse con Google mediante OAuth2/OpenID Connect, integrando esa identidad externa con la sesion local del sistema.

## 13. Implementacion de multiples factores de autenticacion

**Estado:** Cumple.

El proyecto implementa autenticacion multifactor mediante codigos TOTP de 6 digitos, compatibles con aplicaciones como Microsoft Authenticator y Google Authenticator. Con esto, el inicio de sesion por correo y contrasena requiere dos factores cuando el usuario activa MFA:

- algo que el usuario sabe: su contrasena;
- algo que el usuario tiene: el codigo temporal generado por su app autenticadora.

### Backend

Se agrego soporte TOTP sin depender de servicios externos:

- generacion de secreto TOTP en Base32;
- generacion de URI `otpauth://` para registrar la cuenta en una app autenticadora;
- verificacion de codigos temporales con ventana de tolerancia de tiempo;
- comparacion segura del codigo esperado contra el codigo recibido.

Archivo principal:

- `backend/src/utils/totp.ts`

El backend agrega las columnas necesarias en `usuarios`:

```sql
mfa_enabled BOOLEAN DEFAULT FALSE
mfa_secret TEXT
```

Estas columnas se crean automaticamente al iniciar el servidor mediante `ensureColumns()` y tambien quedaron incluidas en `database/init.sql` para instalaciones nuevas.

El secreto TOTP se guarda cifrado en base de datos usando el cifrado simetrico AES-256-GCM ya implementado con `DATA_ENCRYPTION_KEY`. Esto es importante porque el secreto TOTP no se puede hashear: el backend necesita recuperarlo para verificar los codigos.

Rutas agregadas:

```txt
GET  /api/usuarios/mfa/status
POST /api/usuarios/mfa/setup
POST /api/usuarios/mfa/verify
POST /api/usuarios/mfa/disable
```

Todas estas rutas estan protegidas con JWT y cookie de sesion. Las rutas `POST` tambien usan token CSRF porque modifican el estado de seguridad de la cuenta.

### Activacion desde perfil

En el frontend se agrego una seccion dentro de Perfil > Seguridad para:

- consultar si MFA esta activo;
- generar una clave para el autenticador;
- copiar la clave manual o URI `otpauth://`;
- verificar el primer codigo de 6 digitos;
- desactivar MFA solicitando contrasena actual y codigo del autenticador.

Archivos relacionados:

- `ecultivo-web/components/Profile/MfaSection.tsx`
- `ecultivo-web/components/Profile/SecuritySection.tsx`

### Login con MFA

Cuando el usuario inicia sesion con correo y contrasena, el backend primero valida la contrasena con `bcrypt`. Si la cuenta tiene MFA activo, no crea sesion todavia; responde:

```json
{
  "success": true,
  "mfaRequired": true
}
```

El frontend muestra entonces el campo del codigo de 6 digitos. Solo si el codigo TOTP es valido, el backend genera el JWT y configura las cookies seguras de sesion.

Archivo relacionado:

- `ecultivo-web/components/Login/LoginForm.tsx`
- `backend/src/controllers/auth.controller.ts`

### Relacion con Google OAuth

El MFA local tambien aplica cuando el usuario entra con Google OAuth. El flujo queda asi:

1. Google valida la identidad externa del usuario.
2. El backend recibe el callback de Google y busca la cuenta local.
3. Si la cuenta tiene `mfa_enabled = true`, el backend no crea la sesion final todavia.
4. El backend guarda una cookie temporal `oauthMfaToken`, `HttpOnly`, `Secure` en produccion y con expiracion de 5 minutos.
5. El frontend redirige a `/auth/mfa` para solicitar el codigo TOTP local.
6. Solo si el codigo es valido, el backend crea el JWT de sesion y las cookies definitivas.

Esto evita que una cuenta con MFA activo pueda saltarse el segundo factor usando Google OAuth.

Archivos relacionados:

- `backend/src/controllers/auth.controller.ts`
- `backend/src/routes/auth.routes.ts`
- `ecultivo-web/app/auth/mfa/page.tsx`

### Verificacion

Se compilaron backend y frontend:

```bash
npx.cmd tsc --noEmit
```

Ambos proyectos compilaron sin errores.
