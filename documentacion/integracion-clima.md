# Integración meteorológica de ECultivo

Implementación: ubicación opcional en registro y detalle de planta, lugares reutilizables por usuario, pronóstico exterior de Open-Meteo, avisos orientativos y contexto para EBee. Web y Expo consumen el mismo backend.

## Activar desde DBeaver sin borrar datos

1. Conecta DBeaver a la base de ECultivo que utiliza el backend y comprueba el nombre de la conexión/base seleccionada.
2. Abre `database/migrations/20260919_clima.sql` en un editor SQL de esa conexión.
3. Ejecuta **el script completo** (incluye `BEGIN` y `COMMIT`). Solo crea la tabla `ubicaciones`, agrega tres columnas opcionales a `dispositivos`, restricciones e índices. No ejecuta DELETE, DROP, TRUNCATE ni actualiza plantas anteriores. No ejecutes `database/init.sql` ni recrees los volúmenes de Docker para esta integración.
4. El SELECT final muestra el total de plantas y cuántas tienen ubicación. Las anteriores mantienen ubicación NULL.
5. Si aparece un error, ejecuta `ROLLBACK`, revisa el mensaje y corrige la causa antes de repetir. El límite de espera de bloqueo es de 5 segundos; si se alcanza, repite cuando haya menos actividad. Si DBeaver tiene transacción manual, confirma que la transacción quedó confirmada.
6. Reinicia/reconstruye backend y frontends según tu despliegue habitual. No hay una migración meteorológica automática al arrancar. Las migraciones antiguas que ya ejecutaba `server.ts` siguen existiendo.

El script se puede ejecutar nuevamente: detecta tabla, columnas, índices y restricciones existentes. La referencia compuesta evita asociar a una planta una ubicación de otro usuario.

## Configuración del proveedor

Para desarrollo no comercial, no hace falta una clave. Para una suscripción comercial de Open-Meteo, configura `OPEN_METEO_API_KEY` solo en el entorno del backend y reinícialo. Con clave se utiliza `customer-api.open-meteo.com`; nunca se envía al navegador ni a Expo. Revisa también las condiciones de geocodificación para tu despliegue.

- Pronóstico: https://open-meteo.com/en/docs
- Geocodificación: https://open-meteo.com/en/docs/geocoding-api
- Licencia y planes: https://open-meteo.com/en/pricing

El servidor necesita salida HTTPS hacia Open-Meteo y su servicio de geocodificación. La web usa `/api` y Expo su `EXPO_PUBLIC_API_URL` existente.

## Uso

Al registrar una planta, busca una localidad, selecciona el resultado, asigna un nombre al lugar y pulsa **Guardar y seleccionar lugar**. También puedes reutilizar uno guardado u omitirlo. Configura exterior/interior/invernadero y confirma si recibe lluvia directamente. El centro de la localidad sirve como aproximación regional; la web también permite **Usar mi ubicación** cuando estás junto al cultivo, con permiso del navegador y HTTPS o localhost. Expo permite búsqueda de localidad; no solicita GPS en esta versión.

En el detalle, **Añadir/Editar ubicación** permite completar plantas anteriores, cambiar de lugar y quitar la asociación mediante **Sin ubicación** y **Guardar cambios en la planta**. Cambiar la selección de una planta no cambia las otras que comparten el lugar. Guardar un lugar crea una entrada reutilizable; no modifica por sí solo la planta hasta guardar sus cambios o terminar el registro.

La tarjeta muestra temperatura del aire, humedad ambiental, viento, 24 horas y 7 días, zona horaria, fuente y hora de consulta. La temperatura del suelo sigue en sensores y no se sustituye por la del aire. La geolocalización web es puntual, sin seguimiento continuo.

## Avisos y límites

- Exterior: aviso general por temperatura prevista <= 0 °C o >= 35 °C en 24 horas.
- Especie: si existe un valor de `TEMP_AIRE` en `especie_parametros`, se compara con el pronóstico. Una desviación de 5 °C muestra la referencia y el rango previsto. Es una comparación orientativa, no un umbral agronómico de daño; no se inventan valores cuando faltan ni se usa `TEMP_TIERRA` como temperatura del aire.
- Lluvia: requiere exterior, lluvia directa y una hora con probabilidad >= 70% y precipitación >= 1 mm en las próximas 6 horas. Se combina con humedad del suelo reciente y especie para alimentar las reglas de riego. La lluvia actual también se reporta cuando el proveedor entrega precipitación mayor que cero.
- Interior/invernadero: se indica que el pronóstico exterior puede diferir del ambiente de la planta.
- Los avisos aparecen al consultar la tarjeta y en el contexto de EBee. No son notificaciones push ni alertas oficiales y no se guardan en `alertas`.
- EBee recibe el clima de la planta abierta, si el cliente envía su ruta, o de hasta tres plantas en una consulta general. Un fallo del clima no bloquea el chat. No se reentrena ni modifica el modelo ML.
- La automatización debe validar lluvia, humedad del suelo, especie, frescura de datos y límites de dosis antes de accionar bombas. El controlador debe confirmar cada acción. Umbrales específicos por especie, histórico meteorológico y notificaciones en segundo plano quedan como ampliaciones.

## Caché y errores

Caché en memoria por coordenadas/zona horaria durante 5 minutos, compartida por plantas y con un máximo de 500 entradas. Las peticiones simultáneas a la misma ubicación se agrupan. El botón **Actualizar** envía `refresh=true` y omite la caché para consultar Open-Meteo inmediatamente; las cargas normales y automáticas conservan la caché. Timeout del proveedor de 7 segundos; tras un fallo se espera 1 minuto antes de reintentar. Se permite mostrar el último resultado con aviso de desactualización por hasta 6 horas. No se generan avisos de riego con ese resultado antiguo. La caché se pierde al reiniciar y es independiente por proceso.

Antes de la migración, la función devuelve un mensaje de activación pendiente y los registros sin ubicación conservan la ruta anterior. Con proveedor caído se puede seguir editando la ubicación. Todos los endpoints requieren autenticación, los accesos a plantas y ubicaciones verifican propietario y las mutaciones usan la protección CSRF existente.

## Endpoints

| Método y ruta | Uso |
|---|---|
| GET `/api/ubicaciones` | Lugares del usuario |
| GET `/api/ubicaciones/buscar?nombre=Puebla` | Buscar localidad |
| POST `/api/ubicaciones` | Crear lugar con nombre, latitud, longitud, zona_horaria |
| PUT `/api/dispositivos/:id/ubicacion` | Asignar/quitar ubicación y exposición |
| GET `/api/dispositivos/:id/clima` | Configuración, ubicación, pronóstico y avisos |

El registro multipart existente acepta opcionalmente `configuracion_clima` como JSON con `ubicacion_id`, `tipo_espacio`, `recibe_lluvia`. Clientes antiguos pueden omitirlo.

## Verificación local sin tocar la base real

Desde backend: `node --import tsx --test tests/clima.test.ts`. Las pruebas del proveedor usan respuestas simuladas, no la base real. Compilación: `tsc --noEmit` en backend y `tsc --noEmit --incremental false` en web y Expo.

Desde `ecultivo-web`: `node scripts/test-clima-ui.cjs` verifica los componentes reales con Playwright y APIs simuladas; genera capturas en la carpeta temporal `ecultivo-clima-qa`. Requiere Chromium instalado para Playwright.

Para repetir la prueba SQL aislada en PowerShell, instala `@electric-sql/pglite` en una carpeta temporal (no es dependencia de producción) y, desde `backend`, ejecuta:

```powershell
$climaQaPath = Join-Path $env:TEMP 'ecultivo-clima-qa'
npm install --prefix $climaQaPath --no-audit --no-fund --package-lock=false @electric-sql/pglite
$env:CLIMA_TEST_PGLITE = Join-Path $climaQaPath 'node_modules/@electric-sql/pglite'
node --import tsx --test tests/clima.integration.test.ts
```

La prueba crea tablas de ejemplo en memoria, aplica la migración dos veces y verifica conservación de datos, validaciones y propiedad. No abre conexiones al servidor PostgreSQL configurado. Sin `CLIMA_TEST_PGLITE`, esta prueba se omite.

Después de aplicar el SQL, verifica con tu cuenta: registrar sin ubicación; agregar un lugar; asociarlo a una planta existente; reutilizarlo en otra; cambiar a interior; retirar la ubicación; abrir el pronóstico en web y Expo. El flujo físico de vinculación Bluetooth requiere tu dispositivo.
