---
marp: true
theme: gaia
_class: lead
paginate: true
backgroundColor: #f5f5f5
---

# Presentación ECultivo: Ecosistema de Agricultura de Precisión Inteligente
> **Certamen de Proyectos InnovaTecNM 2026**  
> *Sector Agroindustrial | Pitch Oral: 12 minutos*

---

## 🛝 Diapositiva 1: El Problema — La Agricultura Ciega
⏱️ **Tiempo sugerido:** 1:00 minuto  
🎯 **Objetivo de la diapositiva:** Captar la atención del jurado con empatía y datos fríos de la problemática.

### 📋 ¿Qué debe contener esta diapositiva?
* **Título sugerido:** *El problema: La agricultura ciega y el desperdicio operativo*
* **Elementos Visuales clave:** 
  * Imagen impactante de un campo seco o cultivo dañado.
  * Gráfico simple o estadística destacada (ej. porcentaje de pérdidas de cultivos o desperdicio de agua por riego ineficiente).
* **Puntos clave de soporte:**
  * **Ceguera Analítica:** El agricultor promedio toma decisiones de fertilización y riego basándose en intuiciones empíricas, no en datos.
  * **Pérdidas Económicas:** El costo de la sobre-fertilización química y el desperdicio del agua degradan los suelos y encarecen la producción.
  * **Impacto:** Consecuencias drásticas como estrés hídrico recurrente y muerte vegetal prevenible.

## 🛝 Diapositiva 2: La Solución — ¿Qué es ECultivo?
⏱️ **Tiempo sugerido:** 1:50 minutos  
🎯 **Objetivo de la diapositiva:** Introducir la propuesta de valor centrada en la analítica de precisión y nuestro núcleo de Inteligencia Artificial.

### 📋 ¿Qué debe contener esta diapositiva?
* **Título sugerido:** *ECultivo: Ecosistema IoT e IA de Agricultura de Precisión*
* **Elementos Visuales clave:**
  * Diagrama simplificado de arquitectura de datos (ESP32 $\rightarrow$ MQTT Mosquitto $\rightarrow$ Node.js/TypeScript $\rightarrow$ TimescaleDB $\rightarrow$ Modelos de IA).
  * Lista e íconos de las **13 variables críticas** de monitoreo real (Macronutrientes N-P-K, pH, conductividad eléctrica, salinidad, luz, lluvia, temperatura/humedad de suelo y aire, y gas ppm).
* **Puntos clave de soporte ("Lo que se tiene implementado"):**
  * **Hardware de Campo Autónomo:** Prototipo con microcontrolador **ESP32** con comunicación dual (Wi-Fi para telemetría activa en campo y Bluetooth BLE optimizado con **NimBLE** para onboarding en navegador).
  * **Persistencia Avanzada:** Base de datos en **PostgreSQL** con la extensión **TimescaleDB** (hipertabla optimizada para series de tiempo de sensores, con compresión columnar del 90\% para históricos).
  * **IA Diagnóstica de Base:** Un motor de reglas de inferencia agrónoma para el mapeo instantáneo de rangos de salud y umbrales botánicos.

---

## 🛝 Diapositiva 3: ¿Cómo funciona? — Demo del Prototipo
⏱️ **Tiempo sugerido:** 2:30 minutos  
🎯 **Objetivo de la diapositiva:** Demostrar que la infraestructura técnica actual funciona de manera robusta y en tiempo real.

### 📋 ¿Qué debe contener esta diapositiva?
* **Título sugerido:** *Flujo de Datos en Tiempo Real e Ingesta Activa*
* **Elementos Visuales clave:**
  * **Imágenes y Capturas de Pantalla de Alta Resolución del Dashboard Web:** Dado que *no se permiten prototipos físicos en la sala*, se deben mostrar imágenes claras y nítidas que expongan:
    1. El panel de Next.js (Bento Grid) recibiendo telemetría en tiempo real con curvas fluctuantes de humedad y macronutrientes.
    2. Visualizaciones de las alertas activadas por estrés hídrico o pH fuera de rango.
    3. Capturas de la interfaz web mostrando diagnósticos agrónomos rápidos.
* **Puntos clave de soporte ("El Flujo Técnico Implementado"):**
  * **Transmisión de Baja Latencia:** Ingesta de telemetría vía **MQTT (broker Mosquitto)** ➔ validación y persistencia instantánea en la hipertabla de **TimescaleDB** ➔ retransmisión por WebSockets (**Socket.io**) al frontend en milisegundos.
  * **Visualización Dinámica:** Interfaz web interactiva en Next.js que responde reactivamente a los cambios del suelo sin necesidad de recargar la página.

---

## 🛝 Diapositiva 4: Visión del Producto Comercial (Modelos de IA a Futuro)
⏱️ **Tiempo sugerido:** 2:00 minutos  
🎯 **Objetivo de la diapositiva:** Vender la visión del producto final comercial (Kit Pro), destacando el enorme peso de los modelos predictivos inteligentes.

### 📋 ¿Qué debe contener esta diapositiva?
* **Título sugerido:** *Inteligencia Artificial Predictiva y Automatización de Precisión*
* **Elementos Visuales clave:**
  * **Renders o Mockups 3D profesionales** del dispositivo final con gabinete industrial hermético para intemperie.
  * Maquetas de la interfaz de la **App Móvil Nativa (Android)** con alertas predictivas visuales.
  * Esquema simplificado del sistema de dosificación peristáltica de nutrientes controlado por la IA.
* **Puntos clave de soporte ("Lo que se planea - Núcleo de IA del Producto Comercial"):**
  * **Modelos Predictivos de Plagas y Enfermedades:** Lógica de Inteligencia Artificial que analizará microclima y telemetría histórica para anticipar de forma preventiva hongos o deficiencias nutricionales foliares antes de que sean visibles.
  * **Algoritmos de Riego Variable Adaptativo:** Modelo de *forecasting* agrónomo para pronosticar microclima y estimar la tasa de evapotranspiración, optimizando el suministro de agua.
  * **Dosificación NPK Micrométrica por IA:** Algoritmos de optimización para inyectar macronutrientes líquidos (N-P-K) en mililitros exactos mediante **bombas peristálticas** automáticas.
  * **App Móvil Android Nativa:** Interfaz nativa comercial para recibir notificaciones push en segundo plano ante alertas predictivas críticas.
  * **Gabinete Sellado IP:** Dispositivo robusto e integrado con panel solar compacto para campo.

---

## 🛝 Diapositiva 5: Modelo de Negocios
⏱️ **Tiempo sugerido:** 1:30 minutos  
🎯 **Objetivo de la diapositiva:** Demostrar viabilidad financiera, rentabilidad y sostenibilidad del proyecto.

### 📋 ¿Qué debe contener esta diapositiva?
* **Título sugerido:** *Modelo de Ingresos Híbrido y Escalable*
* **Elementos Visuales clave:**
  * Gráfico o tarjetas claras con los precios, costos y márgenes de ganancia.
* **Puntos clave de soporte:**
  * **Hardware (Kit Pro):** Precio fijo de lanzamiento: \$5,490 MXN. Costo estimado de producción: \$3,650 MXN por unidad en un lote de 100. Incluye PCB personalizada, sensor, sistema solar, bombas y carcasa de plástico inyectado.
  * **Molde de inyección:** Inversión inicial estimada de \$30,000 MXN, amortizable a \$300 por unidad en el primer lote; la carcasa después del molde se estima en \$260 por pieza.
  * **SaaS Recurrente (Agrónomo IA):** Suscripción mensual de \$299 MXN para diagnósticos avanzados, históricos analíticos, alertas y recomendaciones de optimización.
  * **Estrategia de Entrada:** 3 meses del plan base incluidos con la compra; el precio y el costo se validarán con cotizaciones de proveedores antes de escalar.

---

## 🛝 Diapositiva 6: Mercado e Impacto
⏱️ **Tiempo sugerido:** 1:30 minutos  
🎯 **Objetivo de la diapositiva:** Dimensionar la oportunidad de negocio y destacar el impacto social y ecológico.

### 📋 ¿Qué debe contener esta diapositiva?
* **Título sugerido:** *Mercado Objetivo e Impacto Sostenible*
* **Elementos Visuales clave:**
  * Gráfico de pastel o pirámide con la segmentación del mercado (pequeños y medianos agricultores locales).
  * Iconografía alineada con los Objetivos de Desarrollo Sostenible (ODS - Acción por el clima, fin de la pobreza).
* **Puntos clave de soporte:**
  * **Segmento Desatendido:** El mercado de pequeños y medianos productores carece de acceso a tecnologías complejas de precisión debido a sus altos costos de adquisición.
  * **Impacto Ecológico:** Reducción medible del desperdicio de agua dulce (hasta un 40% proyectado) y de la contaminación de acuíferos por escurrimientos químicos.
  * **Impacto Social:** Empoderamiento del agricultor para tomar decisiones inteligentes y mejorar el rendimiento por hectárea.

---

## 🛝 Diapositiva 7: Propiedad Intelectual y Cierre
⏱️ **Tiempo sugerido:** 2:00 minutos  
🎯 **Objetivo de la diapositiva:** Blindar legalmente la tecnología ante el jurado y cerrar con una fuerte llamada a la acción.

### 📋 ¿Qué debe contener esta diapositiva?
* **Título sugerido:** *Protección Jurídica y Ruta de Crecimiento*
* **Elementos Visuales clave:**
  * Iconos de protección jurídica e hitos de la hoja de ruta en una línea del tiempo simple.
* **Puntos clave de soporte:**
  * **Modelo de Utilidad (Hardware):** Registro ante el IMPI para proteger el diseño tridimensional del bastón de campo integrado, soporte físico y acomodo del panel solar.
  * **Secreto Industrial (Software e IA):** Protección del motor inferencial agrónomo escrito en Prolog y el pipeline conversacional y de RAG de EBee.
  * **Llamada a la Acción (Cierre):** *“Únanse a la revolución del campo inteligente: ECultivo democratiza la salud de nuestros suelos.”* ¿Qué recursos se requieren actualmente para avanzar? (ej. alianzas estratégicas de validación en campo).
