# ECultivo - Material para portfolio y curriculum

## Resumen corto para curriculum

**ECultivo | Plataforma IoT + IA para agricultura de precision**  
Desarrolle un ecosistema full-stack para monitoreo agricola en tiempo real, integrando firmware ESP32, MQTT, backend Node.js/TypeScript, TimescaleDB, servicio ML en FastAPI y dashboard web en Next.js. El sistema registra 13 variables agronomicas, genera alertas inteligentes, visualiza historicos y permite control de actuadores de riego/fertilizacion.

## Bullets recomendados para CV

- Diseñe e implemente una arquitectura IoT end-to-end con ESP32, MQTT Mosquitto, Node.js/Express, Socket.io, TimescaleDB, FastAPI y Next.js para monitoreo agricola en tiempo real.
- Modele una base de datos PostgreSQL/TimescaleDB optimizada para series de tiempo, con hipertabla de mediciones, catalogo de sensores, dispositivos, alertas, usuarios, especies y etiquetas de entrenamiento.
- Construí un pipeline de ingesta de telemetria que valida dispositivos por MAC, evita duplicados, persiste mediciones, emite datos en vivo por WebSockets y dispara inferencia de ML.
- Integre modelos de machine learning y sistema experto para clasificacion de estres, forecasting, clustering, diagnostico de enfermedades y recomendaciones agronomicas.
- Desarrolle un dashboard web con Next.js, React, TypeScript, Tailwind, Recharts, animaciones y comunicacion en tiempo real para visualizar sensores, alertas, perfil, notificaciones y control de bombas.
- Implemente autenticacion segura con JWT, Google OAuth/OpenID Connect, MFA TOTP, cookies HttpOnly/Secure/SameSite, proteccion CSRF, rate limiting, validacion de entradas y encabezados de seguridad con Helmet.
- Agregue mecanismos de integridad y cifrado: firmas HMAC para mediciones ESP32/MQTT, tokens firmados RS256, cifrado AES-256-GCM para datos personales y hashing de contrasenas con bcrypt.
- Contenerice la solucion con Docker Compose, integrando backend, servicio ML, TimescaleDB, broker MQTT, simulador ESP32 y proxy HTTPS con Caddy.

## Version para portfolio

### Titulo

**ECultivo - Ecosistema IoT + IA para agricultura de precision**

### Descripcion

ECultivo es una plataforma tecnologica para ayudar a productores a tomar decisiones agronomicas basadas en datos reales del cultivo. El proyecto integra un dispositivo de campo con ESP32, sensores de suelo y clima, comunicacion MQTT, almacenamiento de series temporales, analitica en tiempo real, modelos de IA y una interfaz web para monitorear plantas, recibir alertas y controlar actuadores.

El sistema fue planteado como prototipo para el sector agroindustrial de InnovaTecNM 2026. En la etapa local obtuvo el primer lugar en la categoria Sector Agroindustrial, con enfoque en sustentabilidad, reduccion de desperdicio de agua/fertilizantes y democratizacion de agricultura de precision para pequenos y medianos productores.

### Problema que resuelve

Muchos agricultores toman decisiones de riego y fertilizacion sin datos objetivos del suelo o del microclima. Esto puede provocar desperdicio de agua, sobrefertilizacion, estres hidrico, degradacion del suelo y perdidas de cultivo. ECultivo busca convertir variables agronomicas en informacion accionable mediante sensores, visualizacion historica e inteligencia artificial.

### Mi contribucion tecnica

- Arquitectura completa del sistema: firmware, broker MQTT, API, base de datos, ML service, frontend web y despliegue con Docker.
- Backend REST en Node.js/Express con TypeScript para autenticacion, usuarios, dispositivos, especies, sensores, mediciones, alertas, IA y control de actuadores.
- Ingesta de datos IoT por MQTT y HTTP, con validacion de integridad, persistencia en TimescaleDB y actualizacion en vivo mediante Socket.io.
- Dashboard Next.js con experiencia de usuario completa: landing, login, registro, OAuth, MFA, perfil, plantas, analiticas, notificaciones, chatbot y panel de bombas.
- Servicio ML en FastAPI con endpoints para inferencia, entrenamiento, dataset y sistema experto basado en reglas Prolog.
- Implementacion de seguridad web: CSRF, cookies seguras, CORS restringido, rate limiting, Helmet, JWT RS256, MFA TOTP, OAuth Google, hashing bcrypt y cifrado AES-GCM.
- Firmware ESP32 para lectura de sensores, comunicacion MQTT, firma de payloads y control de actuadores.

## Arquitectura del sistema

```txt
ESP32 + sensores + actuadores
        |
        | MQTT / HTTP
        v
Mosquitto Broker ----> Backend Node.js/Express + TypeScript
                            |
                            | WebSockets
                            v
                    Frontend Next.js
                            |
                            v
                  PostgreSQL + TimescaleDB
                            |
                            v
                   FastAPI ML Service + Prolog
```

## Funcionalidades destacadas

- Monitoreo de 13 variables: humedad de suelo, temperatura de suelo, luz, lluvia, temperatura del aire, humedad del aire, gas, pH, nitrogeno, fosforo, potasio, conductividad y salinidad.
- Dashboard en tiempo real con graficas, tarjetas de sensores, historicos y estado de conexion del dispositivo.
- Sistema de alertas con severidad, notificaciones y estado de lectura.
- Control manual y automatico de bomba de riego y bombas peristalticas de nutrientes.
- Inferencia ML para detectar estres hidrico, exceso de humedad, poca luz, pH anormal, gases y estado saludable.
- Forecasting para estimar horas antes de condiciones criticas.
- Clustering para identificar patrones ocultos en los datos.
- Sistema experto en Prolog para diagnostico de enfermedades y adivinanza/identificacion de plantas por caracteristicas.
- Chatbot agronomico EBee con contexto de los datos reales del usuario.
- Onboarding de dispositivos y plantas con asociacion por usuario, especie, alias e imagen.
- Simulador ESP32 para probar telemetria sin hardware fisico.

## Stack tecnico

**Frontend web:** Next.js, React, TypeScript, Tailwind CSS, Recharts, Socket.io Client, Framer Motion, GSAP, Lottie, Lucide Icons.  
**Backend:** Node.js, Express, TypeScript, PostgreSQL `pg`, Socket.io, MQTT.js, Zod, Multer, Cloudinary, Resend.  
**ML/IA:** Python, FastAPI, scikit-learn, pandas, PySWIP/Prolog, paho-mqtt.  
**Base de datos:** PostgreSQL, TimescaleDB, UUID, indices, hipertabla para series de tiempo.  
**IoT:** ESP32, MQTT, Mosquitto, sensores de suelo/clima, actuadores de riego y nutrientes.  
**DevOps:** Docker Compose, Caddy reverse proxy, contenedores para API, ML service, TimescaleDB, MQTT y simulador.

## Seguridad implementada

- Autenticacion con JWT y cookies HttpOnly/Secure/SameSite.
- Google OAuth2/OpenID Connect.
- MFA TOTP compatible con apps autenticadoras.
- Proteccion CSRF para metodos que modifican estado.
- Rate limiting en login y flujos sensibles.
- CORS restringido y headers de seguridad con Helmet.
- Validacion global de entradas contra XSS, SQL injection basica, bytes nulos y prototype pollution.
- Consultas parametrizadas en PostgreSQL y listas blancas para columnas dinamicas.
- Hashing de contrasenas con bcrypt.
- Cifrado AES-256-GCM para datos personales.
- JWT con firma asimetrica RS256.
- Firmas HMAC para verificar integridad de mediciones ESP32/MQTT.
- HTTPS en despliegue mediante Caddy.

## Metricas y resultados para mencionar

> Usar estas cifras solo si se mantienen como parte de la evidencia/documentacion del prototipo.

- 13 variables agronomicas monitoreadas.
- Prototipo documentado para InnovaTecNM 2026, sector agroindustrial.
- Primer lugar en la etapa local de InnovaTecNM 2026 en la categoria Sector Agroindustrial.
- Transmision MQTT reportada con 100% de exito en la fase de experimentacion documentada.
- Respuesta de actuadores reportada menor a 1.2 segundos.
- Usabilidad documentada con 91.6% de aprobacion en prueba con 30 usuarios.
- Autonomia proyectada/documentada de hasta 3 meses sin luz solar, usando bateria de 90,000 mAh y panel solar.

## Mejoras planeadas para la siguiente etapa

- Crear una app nativa para movil enfocada en monitoreo de cultivos, alertas criticas y control estable del dispositivo.
- Mejorar los modelos de ML para optimizar decisiones de riego y fertilizacion con base en telemetria historica y condiciones del cultivo.
- Robustecer la logica de automatizacion para que el sistema recomiende o ejecute acciones mas precisas sobre bombas de riego y nutrientes.

## Texto corto para LinkedIn o README de portfolio

ECultivo es un ecosistema IoT + IA para agricultura de precision. Integra un dispositivo ESP32 con sensores de suelo y clima, telemetria MQTT, backend Node.js/TypeScript, TimescaleDB, servicio ML en FastAPI y dashboard Next.js en tiempo real. La plataforma permite monitorear 13 variables agronomicas, generar alertas inteligentes, visualizar historicos, ejecutar diagnosticos con IA y controlar actuadores de riego/fertilizacion. El prototipo obtuvo primer lugar en la etapa local de InnovaTecNM 2026, categoria Sector Agroindustrial. Tambien incorpora autenticacion avanzada, OAuth Google, MFA, CSRF, cifrado, firmas de integridad y despliegue contenerizado con Docker.

## Version ultra corta para CV de una linea

**ECultivo:** ecosistema IoT + IA para agricultura de precision con ESP32, MQTT, Node.js/TypeScript, TimescaleDB, FastAPI ML, Next.js, WebSockets, Docker y seguridad avanzada.

## Palabras clave ATS

IoT, ESP32, MQTT, Mosquitto, Node.js, Express, TypeScript, Next.js, React, FastAPI, Python, scikit-learn, Prolog, PostgreSQL, TimescaleDB, Docker, Caddy, WebSockets, Socket.io, machine learning, forecasting, clustering, REST API, JWT, OAuth2, OpenID Connect, MFA, TOTP, CSRF, bcrypt, AES-256-GCM, HMAC, RS256, agricultura de precision, dashboards en tiempo real.

## Enfoque recomendado segun el puesto

### Para roles full-stack

Destacar Next.js, React, Node.js/Express, TypeScript, PostgreSQL, WebSockets, autenticacion, seguridad y Docker.

### Para roles backend

Destacar API REST, ingestion MQTT/HTTP, TimescaleDB, validacion de datos, sockets, seguridad, integridad de mediciones, Docker y arquitectura distribuida.

### Para roles IoT

Destacar ESP32, sensores, MQTT, Mosquitto, firma de payloads, simulador de telemetria, control de actuadores y flujo dispositivo-servidor.

### Para roles IA/ML

Destacar FastAPI, scikit-learn, entrenamiento/inferencia, forecasting, clustering, sistema experto Prolog, dataset de mediciones y alertas inteligentes.

### Para roles frontend

Destacar dashboard en Next.js, React, TypeScript, Tailwind, graficas, UI de monitoreo, notificaciones, animaciones, chatbot y experiencia web responsive.
