# Guion para video de seguridad de ECultivo

Duracion sugerida: 8 a 10 minutos.

## 1. Introduccion

Hola, en este video voy a explicar de forma breve las caracteristicas de seguridad que se implementaron en mi proyecto de especialidad, llamado ECultivo.

ECultivo es una aplicacion web conectada con dispositivos ESP32 para monitorear cultivos. Como el sistema maneja usuarios, sesiones, datos personales, dispositivos y mediciones, se agregaron varias capas de seguridad en frontend, backend, base de datos y despliegue.

La idea principal fue no depender de una sola proteccion, sino aplicar controles en diferentes partes del sistema.

## 2. Cookies protegidas

Primero, el sistema usa cookies protegidas para manejar la sesion del usuario.

La cookie principal se llama `token` y contiene el JWT de sesion. Esta cookie se configura como `HttpOnly`, por lo que JavaScript del navegador no puede leerla. Tambien usa `Secure` en produccion, para que solo viaje por HTTPS, y `SameSite=Strict`, para evitar que se envie en solicitudes originadas desde otros sitios.

Tambien se protegieron cookies auxiliares como `usuarioId` y `dispositivoId`, que antes podian ser mas accesibles desde el frontend.

Con esto se reduce el riesgo de robo de sesion por XSS y tambien se ayuda a prevenir ataques CSRF.

Archivos que puedo mostrar:

- `backend/src/controllers/auth.controller.ts`: configuracion de cookies y creacion de `token`, `usuarioId` y `dispositivoId`.
- `documentacion/seguridad-rubrica.md`: explicacion extendida del punto.

## 3. JWT para autenticacion

Para autenticar usuarios se usan tokens JWT.

Cuando un usuario inicia sesion correctamente, el backend genera un JWT con la informacion minima necesaria, como el id y correo del usuario. Ese token tiene expiracion y se envia en una cookie segura.

Ademas, el proyecto ya no usa una clave por defecto para firmar tokens. En su lugar, el backend exige llaves configuradas por variables de entorno.

Tambien se mejoro la firma de JWT usando RS256, es decir, firma con llave privada y verificacion con llave publica. Esto permite demostrar autenticidad de los tokens mediante firmas digitales.

Archivos que puedo mostrar:

- `backend/src/controllers/auth.controller.ts`: generacion del JWT al iniciar sesion.
- `backend/src/middlewares/auth.middleware.ts`: validacion del JWT en rutas protegidas.
- `backend/src/config/jwt.ts`: configuracion de llaves y algoritmo RS256.

## 4. Prevencion de inyecciones SQL y JavaScript

Para prevenir inyecciones SQL, el backend usa consultas parametrizadas. Esto significa que los datos que llegan del usuario no se concatenan directamente dentro del SQL.

Por ejemplo, cuando se consulta un usuario o dispositivo, los valores se pasan como parametros. Asi, aunque alguien escriba algo malicioso en un input, no se interpreta como parte de la consulta SQL.

Tambien se agrego un middleware global para validar entradas del backend. Este middleware bloquea patrones peligrosos como etiquetas `script`, eventos tipo `onclick`, URLs `javascript:`, bytes nulos y algunos patrones comunes de SQL injection.

En el frontend tambien se reviso el riesgo de XSS. El caso principal estaba en el chatbot, donde antes se usaba `dangerouslySetInnerHTML`. Eso se cambio para renderizar texto de forma segura con React, evitando insertar HTML arbitrario en la pagina.

En resumen, la prevencion se cubre en varias capas: validacion de entrada, consultas parametrizadas y renderizado seguro en frontend.

Archivos que puedo mostrar:

- `backend/src/middlewares/inputSecurity.middleware.ts`: validacion global contra patrones peligrosos.
- `backend/src/models/User.model.ts`: consultas parametrizadas con `$1`, `$2`, etc.
- `backend/src/models/Dispositivo.model.ts`: consultas parametrizadas y filtrado por usuario.
- `backend/src/controllers/sensor.controller.ts`: validacion de codigos de sensor.
- `ecultivo-web/components/Home/Chatbot.tsx`: renderizado seguro sin `dangerouslySetInnerHTML`.

## 5. Hashing de contrasenas

Las contrasenas de usuario no se guardan en texto plano.

Cuando un usuario se registra, cambia su contrasena o restablece su contrasena, el backend genera un hash con `bcrypt`. Despues, durante el login, no se compara contra una contrasena guardada, sino contra ese hash.

Esto es importante porque, si alguien llegara a ver la base de datos, no encontraria las contrasenas reales.

Tambien para usuarios creados con Google OAuth se genera una contrasena temporal aleatoria y se guarda solo su hash, para evitar contrasenas fijas o predecibles.

Archivos que puedo mostrar:

- `backend/src/controllers/user.controller.ts`: hashing con `bcrypt` en registro y cambio de contrasena.
- `backend/src/controllers/auth.controller.ts`: comparacion con `bcrypt.compare` en login y hash temporal para usuarios OAuth.
- `database/init.sql`: columna `password_hash`.

## 6. Proteccion CSRF Cross-Site Request Forgery

Como el proyecto usa cookies para la sesion, tambien se implemento proteccion contra CSRF.

El backend tiene un endpoint que entrega un token CSRF firmado. El frontend lo obtiene y lo envia en el encabezado `X-CSRF-Token` cuando hace acciones que modifican datos, como iniciar sesion, registrar usuario, editar perfil, cambiar contrasena, agregar plantas o modificar dispositivos.

El backend valida que el token exista, coincida y tenga una firma valida. Si el token no es correcto, rechaza la solicitud.

La unica excepcion es la ruta de mediciones del ESP32, porque no es un formulario del navegador, sino una ruta usada por dispositivos.

Archivos que puedo mostrar:

- `backend/src/middlewares/csrf.middleware.ts`: emision y validacion del token CSRF.
- `backend/src/server.ts`: registro global de `/api/csrf-token` y `csrfProtection`.
- `ecultivo-web/lib/csrf.ts`: helper `csrfFetch` que agrega `X-CSRF-Token`.
- `ecultivo-web/components/Login/LoginForm.tsx`: ejemplo de formulario usando `csrfFetch`.

## 7. Advertencia Self-XSS

Tambien se agrego una advertencia contra Self-XSS en la consola del navegador.

Este ataque ocurre cuando una persona es enganada para copiar y pegar codigo en DevTools. No es algo que se pueda bloquear completamente desde el backend, porque el propio usuario estaria ejecutando codigo en su navegador.

Por eso se agrego un mensaje visible en consola que advierte al usuario que no pegue codigo desconocido.

Archivos que puedo mostrar:

- `ecultivo-web/components/Security/SelfXssWarning.tsx`: advertencia que se imprime en consola.
- `ecultivo-web/app/layout.tsx`: componente incluido globalmente en la aplicacion.

## 8. Encabezados de seguridad

El proyecto tambien configura encabezados de seguridad tanto en backend como en frontend.

En el backend se usa `helmet` para aplicar cabeceras como `Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy` y `Strict-Transport-Security`.

En el frontend con Next.js tambien se agregaron headers como:

- `Content-Security-Policy`;
- `X-Frame-Options`;
- `X-Content-Type-Options`;
- `Referrer-Policy`;
- `Permissions-Policy`;
- `Strict-Transport-Security`.

Estos encabezados ayudan a reducir riesgos como XSS, clickjacking, carga de recursos no autorizados y uso innecesario de APIs sensibles del navegador.

Archivos que puedo mostrar:

- `backend/src/server.ts`: configuracion de `helmet`, HSTS, CORS y `X-XSS-Protection`.
- `ecultivo-web/next.config.ts`: headers de seguridad del frontend, incluyendo CSP, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy`.

## 9. Integridad de datos con hashing y HMAC

Para proteger la integridad de datos transmitidos, especialmente las mediciones del ESP32, se agrego HMAC-SHA256.

El ESP32 envia las mediciones junto con una marca de tiempo y una firma. El backend vuelve a calcular esa firma usando la misma clave secreta. Si alguien altera la medicion en transito, por ejemplo cambiando temperatura o humedad, la firma ya no coincide y el backend puede rechazar el dato.

Tambien se usan firmas HMAC en otros tokens del sistema, como el token CSRF y el parametro `state` del flujo de Google OAuth.

Para contrasenas almacenadas, el hashing con `bcrypt` tambien ayuda a detectar cambios, porque si el hash se altera, la contrasena real ya no valida.

Archivos que puedo mostrar:

- `backend/src/utils/measurementIntegrity.ts`: generacion y verificacion de HMAC.
- `backend/src/middlewares/measurementIntegrity.middleware.ts`: validacion de mediciones por HTTP.
- `backend/src/config/mqtt.ts`: validacion de mediciones recibidas por MQTT.
- `ESP32/espdesplegado.ino` y `ESP32/esplocal.ino`: firma HMAC generada desde el dispositivo.
- `backend/src/middlewares/csrf.middleware.ts`: otro ejemplo de HMAC en tokens CSRF.

## 10. Cifrado simetrico

El proyecto tambien usa cifrado simetrico para almacenamiento seguro de datos personales.

Se implemento AES-256-GCM en backend para cifrar campos como nombre y apellidos del usuario antes de guardarlos en la base de datos.

Cuando el backend necesita mostrar esos datos al usuario, los descifra. Entonces el frontend sigue funcionando igual, pero en la base de datos esos datos no quedan legibles directamente.

No se cifra el correo porque se usa para iniciar sesion, validar unicidad y enviar correos. Cifrarlo de forma aleatoria complicaria busquedas y restricciones `UNIQUE`.

Ademas, AES-GCM incluye un tag de autenticacion. Eso significa que si alguien modifica el dato cifrado en la base de datos, el descifrado falla.

Archivos que puedo mostrar:

- `backend/src/utils/encryption.ts`: cifrado y descifrado AES-256-GCM.
- `backend/src/models/User.model.ts`: cifrado de nombre y apellidos antes de guardar.
- `backend/src/server.ts`: migracion ligera para cifrar datos personales existentes.

## 11. HTTPS con Docker y Caddy

Para transmision segura, el despliegue usa HTTPS mediante Caddy en Docker.

El servicio de Caddy funciona como proxy inverso. Recibe trafico por los puertos 80 y 443, gestiona certificados TLS y reenvia las solicitudes al contenedor del backend.

Esto permite demostrar que la API se expone por HTTPS en la version contenerizada del proyecto.

Ademas, las cookies `Secure` y el encabezado HSTS refuerzan el uso de HTTPS en produccion.

Archivos que puedo mostrar:

- `docker-compose.yml`: servicio `caddy`, puertos `80` y `443`, y reverse proxy hacia la API.
- `backend/src/server.ts`: HSTS y configuracion de cookies seguras en produccion.

## 12. Firmas digitales

Para el punto de firmas digitales, el proyecto usa JWT con RS256.

Esto significa que el backend firma los tokens con una llave privada y los verifica con una llave publica. Si alguien modifica el contenido del token, la verificacion falla.

La diferencia con HMAC es que HMAC usa una clave compartida, mientras que RS256 usa un par de llaves: privada para firmar y publica para verificar.

Por eso este punto queda cubierto con la firma digital de los JWT.

Archivos que puedo mostrar:

- `backend/src/config/jwt.ts`: algoritmo RS256 y uso de llave privada/publica.
- `backend/src/controllers/auth.controller.ts`: firma de JWT con la llave privada.
- `backend/src/middlewares/auth.middleware.ts`: verificacion de JWT con la llave publica.

## 13. OAuth2 y OpenID Connect

El proyecto tambien implementa autenticacion externa con Google.

El usuario puede iniciar sesion o registrarse usando su cuenta de Google. El backend redirige a Google, recibe el callback, valida el estado del flujo, consulta el perfil del usuario y crea una sesion local con JWT.

El scope incluye `openid`, `email` y `profile`, por lo que se cubre OAuth2 y OpenID Connect.

Tambien se protege el parametro `state` con HMAC y expiracion para evitar manipulacion durante el flujo de redireccion.

Archivos que puedo mostrar:

- `backend/src/routes/auth.routes.ts`: rutas `/google` y `/google/callback`.
- `backend/src/controllers/auth.controller.ts`: flujo completo de Google OAuth, scopes `openid email profile` y validacion del perfil.
- `ecultivo-web/components/UI/GoogleAuthButton.tsx`: boton de acceso con Google.
- `ecultivo-web/app/auth/oauth-complete/page.tsx`: pantalla intermedia al terminar OAuth.

## 14. Autenticacion multifactor

Finalmente, se implemento autenticacion multifactor con TOTP.

Esto permite usar aplicaciones como Microsoft Authenticator o Google Authenticator. El usuario activa MFA desde su perfil y, despues de eso, para iniciar sesion necesita dos factores:

- su contrasena;
- un codigo temporal de 6 digitos generado por la app autenticadora.

El backend no crea la sesion hasta que ambos factores sean validos. Primero valida la contrasena con `bcrypt` y luego verifica el codigo TOTP.

Tambien se aplico MFA al flujo de Google OAuth. Si el usuario entra con Google pero su cuenta local tiene MFA activo, el backend no crea la sesion final inmediatamente. Primero genera una cookie temporal `oauthMfaToken` de 5 minutos y redirige a `/auth/mfa`, donde se solicita el codigo TOTP local.

El secreto TOTP se guarda cifrado en la base de datos, porque el backend necesita recuperarlo para verificar codigos y por eso no se puede guardar como hash.

Archivos que puedo mostrar:

- `backend/src/utils/totp.ts`: generacion y verificacion de codigos TOTP.
- `backend/src/controllers/user.controller.ts`: activar, verificar y desactivar MFA.
- `backend/src/routes/user.routes.ts`: rutas `/mfa/status`, `/mfa/setup`, `/mfa/verify` y `/mfa/disable`.
- `backend/src/controllers/auth.controller.ts`: solicitud de MFA en login local y Google OAuth.
- `ecultivo-web/components/Profile/MfaSection.tsx`: configuracion de MFA con QR.
- `ecultivo-web/components/Login/LoginForm.tsx`: segundo paso de MFA en login.
- `ecultivo-web/app/auth/mfa/page.tsx`: segundo paso de MFA despues de Google OAuth.

## 15. Controles adicionales de seguridad

Ademas de los puntos de la rubrica, el proyecto tiene otros controles que mejoran la seguridad general.

Primero, se agrego rate limiting al inicio de sesion. Actualmente se permiten 10 intentos cada 10 minutos por IP. Esto ayuda a reducir fuerza bruta y ataques automatizados, incluso aunque exista MFA.

Tambien se aplica una politica de contrasena fuerte. El backend exige minimo 10 caracteres, mayuscula, minuscula, numero, caracter especial y evita repeticiones excesivas.

Otra mejora es la prevencion de enumeracion de usuarios. En registro y recuperacion de contrasena, el sistema responde de forma generica para no revelar facilmente si un correo existe o no.

Los tokens de recuperacion de contrasena tienen expiracion de 1 hora y se firman con JWT RS256, asi que no pueden modificarse sin invalidarse.

Tambien se restringio CORS. La API no acepta cualquier origen con `*`, sino solamente el frontend permitido por `FRONTEND_URL`.

Finalmente, las rutas protegidas verifican que el usuario autenticado sea propietario de los datos que consulta o modifica, por ejemplo en dispositivos y lecturas.

Archivos que puedo mostrar:

- `backend/src/middlewares/rateLimit.middleware.ts`: limite de intentos de login.
- `backend/src/controllers/user.controller.ts`: politica de contrasena y respuestas genericas en registro.
- `backend/src/controllers/auth.controller.ts`: reset password con token firmado y expiracion.
- `backend/src/server.ts`: CORS restringido a origenes permitidos.
- `backend/src/models/Dispositivo.model.ts`: consultas filtradas por `usuario_id`.
- `backend/src/controllers/dispositivo.controller.ts`: validaciones de propiedad antes de operar sobre dispositivos.

## 16. Resumen de archivos para mostrar rapido

Si necesito ir rapido en el video, mostraria estos archivos principales:

| Punto | Archivo recomendado |
| --- | --- |
| Cookies seguras | `backend/src/controllers/auth.controller.ts` |
| JWT | `backend/src/config/jwt.ts`, `backend/src/middlewares/auth.middleware.ts` |
| Inyecciones SQL/JS | `backend/src/middlewares/inputSecurity.middleware.ts`, `ecultivo-web/components/Home/Chatbot.tsx` |
| Hashing de contrasenas | `backend/src/controllers/user.controller.ts` |
| CSRF | `backend/src/middlewares/csrf.middleware.ts`, `ecultivo-web/lib/csrf.ts` |
| Self-XSS | `ecultivo-web/components/Security/SelfXssWarning.tsx` |
| Headers | `backend/src/server.ts`, `ecultivo-web/next.config.ts` |
| Integridad HMAC | `backend/src/utils/measurementIntegrity.ts`, `ESP32/espdesplegado.ino` |
| Cifrado simetrico | `backend/src/utils/encryption.ts`, `backend/src/models/User.model.ts` |
| HTTPS Docker | `docker-compose.yml` |
| Firmas digitales | `backend/src/config/jwt.ts` |
| OAuth/OpenID | `backend/src/controllers/auth.controller.ts`, `ecultivo-web/components/UI/GoogleAuthButton.tsx` |
| MFA | `backend/src/utils/totp.ts`, `ecultivo-web/components/Profile/MfaSection.tsx` |
| Controles extra | `backend/src/middlewares/rateLimit.middleware.ts`, `backend/src/server.ts` |

## 17. Cierre

En conclusion, ECultivo implementa controles de seguridad en autenticacion, sesiones, validacion de entradas, proteccion de datos, transmision segura e integridad.

Las medidas principales son cookies seguras, JWT, CSRF, hashing de contrasenas, headers de seguridad, cifrado AES-256-GCM, HMAC para integridad, HTTPS con Caddy, firmas digitales con RS256, Google OAuth/OpenID Connect y MFA con TOTP. Como controles adicionales, tambien se agregaron rate limiting, politica de contrasena fuerte, prevencion de enumeracion de usuarios, CORS restringido y tokens temporales para MFA en OAuth.

Con esto el proyecto cumple los puntos de seguridad solicitados en la actividad y queda preparado para demostrar cada caracteristica con codigo y configuracion real del sistema.
