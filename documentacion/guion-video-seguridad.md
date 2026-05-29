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

## 3. JWT para autenticacion

Para autenticar usuarios se usan tokens JWT.

Cuando un usuario inicia sesion correctamente, el backend genera un JWT con la informacion minima necesaria, como el id y correo del usuario. Ese token tiene expiracion y se envia en una cookie segura.

Ademas, el proyecto ya no usa una clave por defecto para firmar tokens. En su lugar, el backend exige llaves configuradas por variables de entorno.

Tambien se mejoro la firma de JWT usando RS256, es decir, firma con llave privada y verificacion con llave publica. Esto permite demostrar autenticidad de los tokens mediante firmas digitales.

## 4. Prevencion de inyecciones SQL y JavaScript

Para prevenir inyecciones SQL, el backend usa consultas parametrizadas. Esto significa que los datos que llegan del usuario no se concatenan directamente dentro del SQL.

Por ejemplo, cuando se consulta un usuario o dispositivo, los valores se pasan como parametros. Asi, aunque alguien escriba algo malicioso en un input, no se interpreta como parte de la consulta SQL.

Tambien se agrego un middleware global para validar entradas del backend. Este middleware bloquea patrones peligrosos como etiquetas `script`, eventos tipo `onclick`, URLs `javascript:`, bytes nulos y algunos patrones comunes de SQL injection.

En el frontend tambien se reviso el riesgo de XSS. El caso principal estaba en el chatbot, donde antes se usaba `dangerouslySetInnerHTML`. Eso se cambio para renderizar texto de forma segura con React, evitando insertar HTML arbitrario en la pagina.

En resumen, la prevencion se cubre en varias capas: validacion de entrada, consultas parametrizadas y renderizado seguro en frontend.

## 5. Hashing de contrasenas

Las contrasenas de usuario no se guardan en texto plano.

Cuando un usuario se registra, cambia su contrasena o restablece su contrasena, el backend genera un hash con `bcrypt`. Despues, durante el login, no se compara contra una contrasena guardada, sino contra ese hash.

Esto es importante porque, si alguien llegara a ver la base de datos, no encontraria las contrasenas reales.

Tambien para usuarios creados con Google OAuth se genera una contrasena temporal aleatoria y se guarda solo su hash, para evitar contrasenas fijas o predecibles.

## 6. Proteccion CSRF

Como el proyecto usa cookies para la sesion, tambien se implemento proteccion contra CSRF.

El backend tiene un endpoint que entrega un token CSRF firmado. El frontend lo obtiene y lo envia en el encabezado `X-CSRF-Token` cuando hace acciones que modifican datos, como iniciar sesion, registrar usuario, editar perfil, cambiar contrasena, agregar plantas o modificar dispositivos.

El backend valida que el token exista, coincida y tenga una firma valida. Si el token no es correcto, rechaza la solicitud.

La unica excepcion es la ruta de mediciones del ESP32, porque no es un formulario del navegador, sino una ruta usada por dispositivos.

## 7. Advertencia Self-XSS

Tambien se agrego una advertencia contra Self-XSS en la consola del navegador.

Este ataque ocurre cuando una persona es enganada para copiar y pegar codigo en DevTools. No es algo que se pueda bloquear completamente desde el backend, porque el propio usuario estaria ejecutando codigo en su navegador.

Por eso se agrego un mensaje visible en consola que advierte al usuario que no pegue codigo desconocido.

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

## 9. Integridad de datos con hashing y HMAC

Para proteger la integridad de datos transmitidos, especialmente las mediciones del ESP32, se agrego HMAC-SHA256.

El ESP32 envia las mediciones junto con una marca de tiempo y una firma. El backend vuelve a calcular esa firma usando la misma clave secreta. Si alguien altera la medicion en transito, por ejemplo cambiando temperatura o humedad, la firma ya no coincide y el backend puede rechazar el dato.

Tambien se usan firmas HMAC en otros tokens del sistema, como el token CSRF y el parametro `state` del flujo de Google OAuth.

Para contrasenas almacenadas, el hashing con `bcrypt` tambien ayuda a detectar cambios, porque si el hash se altera, la contrasena real ya no valida.

## 10. Cifrado simetrico

El proyecto tambien usa cifrado simetrico para almacenamiento seguro de datos personales.

Se implemento AES-256-GCM en backend para cifrar campos como nombre y apellidos del usuario antes de guardarlos en la base de datos.

Cuando el backend necesita mostrar esos datos al usuario, los descifra. Entonces el frontend sigue funcionando igual, pero en la base de datos esos datos no quedan legibles directamente.

No se cifra el correo porque se usa para iniciar sesion, validar unicidad y enviar correos. Cifrarlo de forma aleatoria complicaria busquedas y restricciones `UNIQUE`.

Ademas, AES-GCM incluye un tag de autenticacion. Eso significa que si alguien modifica el dato cifrado en la base de datos, el descifrado falla.

## 11. HTTPS con Docker y Caddy

Para transmision segura, el despliegue usa HTTPS mediante Caddy en Docker.

El servicio de Caddy funciona como proxy inverso. Recibe trafico por los puertos 80 y 443, gestiona certificados TLS y reenvia las solicitudes al contenedor del backend.

Esto permite demostrar que la API se expone por HTTPS en la version contenerizada del proyecto.

Ademas, las cookies `Secure` y el encabezado HSTS refuerzan el uso de HTTPS en produccion.

## 12. Firmas digitales

Para el punto de firmas digitales, el proyecto usa JWT con RS256.

Esto significa que el backend firma los tokens con una llave privada y los verifica con una llave publica. Si alguien modifica el contenido del token, la verificacion falla.

La diferencia con HMAC es que HMAC usa una clave compartida, mientras que RS256 usa un par de llaves: privada para firmar y publica para verificar.

Por eso este punto queda cubierto con la firma digital de los JWT.

## 13. OAuth2 y OpenID Connect

El proyecto tambien implementa autenticacion externa con Google.

El usuario puede iniciar sesion o registrarse usando su cuenta de Google. El backend redirige a Google, recibe el callback, valida el estado del flujo, consulta el perfil del usuario y crea una sesion local con JWT.

El scope incluye `openid`, `email` y `profile`, por lo que se cubre OAuth2 y OpenID Connect.

Tambien se protege el parametro `state` con HMAC y expiracion para evitar manipulacion durante el flujo de redireccion.

## 14. Autenticacion multifactor

Finalmente, se implemento autenticacion multifactor con TOTP.

Esto permite usar aplicaciones como Microsoft Authenticator o Google Authenticator. El usuario activa MFA desde su perfil y, despues de eso, para iniciar sesion necesita dos factores:

- su contrasena;
- un codigo temporal de 6 digitos generado por la app autenticadora.

El backend no crea la sesion hasta que ambos factores sean validos. Primero valida la contrasena con `bcrypt` y luego verifica el codigo TOTP.

El secreto TOTP se guarda cifrado en la base de datos, porque el backend necesita recuperarlo para verificar codigos y por eso no se puede guardar como hash.

## 15. Cierre

En conclusion, ECultivo implementa controles de seguridad en autenticacion, sesiones, validacion de entradas, proteccion de datos, transmision segura e integridad.

Las medidas principales son cookies seguras, JWT, CSRF, hashing de contrasenas, headers de seguridad, cifrado AES-256-GCM, HMAC para integridad, HTTPS con Caddy, firmas digitales con RS256, Google OAuth/OpenID Connect y MFA con TOTP.

Con esto el proyecto cumple los puntos de seguridad solicitados en la actividad y queda preparado para demostrar cada caracteristica con codigo y configuracion real del sistema.
