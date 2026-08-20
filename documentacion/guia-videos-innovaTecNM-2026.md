# Guía para los videos regionales de ECultivo

## Consideraciones generales

- Grabar ambos videos en formato horizontal.
- Entregar únicamente en formato MP4 y resolución HD o Full HD.
- Usar cámara fija o tripié; evitar grabar con el celular en la mano.
- Grabar en un lugar silencioso, bien iluminado y sin contraluz.
- Colocar subtítulos para facilitar la accesibilidad.
- Realizar al menos un ensayo completo de cada video.
- Mantener el mismo nombre, logotipo, colores y mensaje central en ambos videos.
- Usar únicamente material propio del equipo.
- No mostrar contraseñas, tokens, claves MQTT, claves HMAC ni datos personales.

## Participación del equipo

La participación de todos es recomendable, pero no es necesario que todos hablen durante todo el video.

### Video 1: Pitch

- Una persona puede realizar la exposición principal.
- Todos los integrantes pueden aparecer brevemente en la introducción o el cierre.
- Se recomienda que cada integrante tenga una intervención corta si el tiempo lo permite.
- La persona líder debe mantener la continuidad y controlar el tiempo.

### Video 2: Prototipo

- Se recomienda que aparezcan todos los integrantes.
- Cada persona puede asumir una función: presentar componentes, operar el prototipo, mostrar las mediciones, explicar la plataforma o presentar la conclusión.
- No es necesario que todos expliquen la parte técnica completa.
- La participación debe sentirse natural y organizada, no como una presentación fragmentada.

## Camisas y presentación del equipo

- Se recomienda utilizar camisas o playeras personalizadas con el logotipo de ECultivo.
- Todos deben usar el mismo diseño o, al menos, los mismos colores institucionales del proyecto.
- El logotipo debe ser visible, pero no cubrir la explicación ni competir visualmente con el prototipo.
- Usar ropa limpia, formal-casual y sin estampados ajenos al proyecto.
- Evitar gorras, accesorios ruidosos o prendas con textos difíciles de leer.
- Para el Video 2, quienes manipulen bombas, líquidos o componentes deben usar ropa y accesorios seguros.

## Video 1: Pitch

### Requisitos

- Duración mínima: 2:30 minutos.
- Duración máxima: 3:00 minutos.
- No mostrar el prototipo físico durante el Pitch.
- Se pueden mostrar infografías, diagramas, capturas de la plataforma y fotografías de contexto.
- El objetivo es explicar el problema, la solución, la diferencia, la evidencia y el impacto.

### Estructura recomendada

| Tiempo | Parte | Participación y elementos visuales |
|---|---|---|
| 0:00-0:12 | Identificación | Aparece todo el equipo. Se muestra el logotipo, nombre del proyecto e institución. |
| 0:12-0:35 | Gancho y problema | Habla la persona líder. Mostrar una imagen o infografía sobre decisiones de riego sin datos. |
| 0:35-1:05 | Solución | La persona líder explica ECultivo. Mostrar un diagrama digital, sin mostrar el prototipo físico. |
| 1:05-1:35 | Diferenciación | Mostrar sensores representados en una infografía, plataforma web, energía solar e inteligencia artificial. |
| 1:35-2:00 | Validación | Mostrar la encuesta, la prueba de usabilidad y los resultados técnicos disponibles. |
| 2:00-2:30 | Modelo e impacto | Explicar brevemente el kit, la plataforma y los beneficios esperados. |
| 2:30-2:55 | Cierre | Puede aparecer todo el equipo. La persona líder dice la frase final. |

### Guion sugerido

**Identificación y gancho**

> Somos el equipo de ECultivo del Instituto Tecnológico Nacional de México, Campus Colima. ¿Qué ocurre cuando una decisión de riego se toma sin conocer la humedad real del suelo? Puede desperdiciarse agua, aplicarse fertilizante de más o detectarse el estrés de la planta demasiado tarde.

**Problema**

> Muchos productores y personas encargadas del cuidado de plantas utilizan calendarios fijos, observación visual o experiencia empírica. Sin mediciones continuas, es difícil saber cuándo regar, cuánto aplicar o si el cultivo presenta un desequilibrio de pH, humedad o nutrientes.

**Solución**

> ECultivo es un sistema de agricultura de precisión que monitorea variables del suelo y del ambiente, transmite los datos mediante IoT y los muestra en una plataforma web. El usuario puede consultar el estado de su cultivo, revisar históricos, recibir alertas y supervisar acciones de riego o fertirrigación.

**Diferenciación**

> Nuestra propuesta no se limita a mostrar gráficas. ECultivo integra medición, comunicación, análisis y actuación en un mismo ciclo: mide, interpreta, decide, actúa y vuelve a medir. El sistema utiliza un ESP32, comunicación MQTT, conectividad Wi-Fi y BLE, una plataforma digital y alimentación solar para facilitar su uso en distintos entornos.

**Validación**

> En la validación inicial aplicamos una encuesta a 354 personas y realizamos pruebas de usabilidad con 30 usuarios, obteniendo una aprobación reportada de 91.6 por ciento. Estos resultados respaldan el interés por automatizar el cuidado y consultar el cultivo desde un dispositivo digital. El siguiente paso es realizar pilotos con agricultores y técnicos agrícolas.

**Modelo e impacto**

> El modelo combina la venta del kit ECultivo con una plataforma base incluida durante un periodo inicial y una suscripción premium de Agrónomo IA. El impacto se medirá mediante indicadores como consumo de agua, volumen dosificado, tiempo de respuesta, disponibilidad del nodo y comportamiento de las variables del cultivo.

**Cierre**

> ECultivo convierte los datos del cultivo en decisiones oportunas para utilizar mejor el agua, los nutrientes y el tiempo de quienes producen.

### Recomendaciones para el Pitch

- Hablar con claridad y evitar leer todo el texto.
- No explicar cada componente ni mencionar código fuente.
- No mostrar el prototipo físico; su demostración corresponde al segundo video.
- No presentar como resultados comprobados los ahorros o funciones que aún sean estimaciones.
- Usar frases cortas y mantener contacto visual con la cámara.
- Mostrar al equipo completo al inicio y al final, aunque solo una persona realice la exposición principal.

## Video 2: Desarrollo y funcionamiento del prototipo

### Requisitos

- Duración mínima: 4:00 minutos.
- Duración máxima: 6:00 minutos.
- Mostrar el prototipo completo y funcionando.
- Mostrar componentes, entradas, proceso, salidas, mediciones y resultados.
- La operación debe ocurrir frente a la cámara; no debe simularse únicamente con edición.
- Toda medición debe mostrar variable, instrumento, valor y unidades.

### Estructura recomendada

| Tiempo | Parte | Participación y elementos visuales |
|---|---|---|
| 0:00-0:20 | Presentación | Todo el equipo aparece junto al prototipo. |
| 0:20-0:55 | Componentes | Un integrante presenta ESP32, sensores, panel, batería, bombas y mangueras. |
| 0:55-1:35 | Entrada | Otro integrante muestra una lectura real de humedad, pH, temperatura o luz. |
| 1:35-2:10 | Procesamiento | Mostrar el monitor serial, MQTT, backend o dashboard recibiendo la lectura. |
| 2:10-2:55 | Actuación | Mostrar una alerta y la activación de una bomba ante una condición explicada. |
| 2:55-3:35 | Medición | Mostrar caudal, latencia, porcentaje de mensajes o respuesta del actuador. |
| 3:35-4:15 | Plataforma e IA | Mostrar históricos, alertas y EBee con datos del cultivo. |
| 4:15-4:45 | Resultado y TRL | Explicar qué se comprobó, el nivel de desarrollo y las limitaciones. |
| 4:45-5:00 | Cierre | Todo el equipo aparece nuevamente y se presenta el siguiente paso. |

### Secuencia técnica recomendada

1. Mostrar el prototipo completo instalado o preparado para la prueba.
2. Identificar la entrada: por ejemplo, humedad baja en el sustrato.
3. Mostrar el valor de la lectura en el sensor, monitor serial o dashboard.
4. Mostrar el envío del dato mediante MQTT.
5. Mostrar la alerta o regla que interpreta la condición.
6. Mostrar la orden enviada al actuador.
7. Mostrar la bomba activándose.
8. Medir el volumen entregado con una probeta graduada.
9. Mostrar nuevamente el dashboard o el registro de la acción.
10. Explicar el resultado y el siguiente paso de desarrollo.

### Guion sugerido

**Presentación**

> En este video mostramos el desarrollo y funcionamiento del prototipo ECultivo. El sistema integra sensores, un ESP32, comunicación IoT, una plataforma web y actuadores para monitorear y controlar condiciones del cultivo.

**Componentes**

> El ESP32 funciona como unidad de procesamiento y comunicación. La sonda de suelo mide variables como humedad, temperatura, pH, conductividad, salinidad y estimaciones de NPK. También utilizamos sensores ambientales, un panel solar, una batería y bombas para riego y dosificación.

**Entrada**

> En esta prueba observamos la humedad del suelo. La variable medida es [variable], el instrumento utilizado es [instrumento] y el valor obtenido es [valor] [unidades]. La prueba se realiza bajo la condición [describir condición].

**Procesamiento**

> El ESP32 integra la lectura en un mensaje de telemetría y lo envía mediante MQTT. El backend recibe el dato, lo almacena y lo comunica al dashboard, donde podemos observar la lectura sin recargar la plataforma.

**Actuación**

> Al detectar que la humedad se encuentra por debajo del umbral configurado, el sistema genera la acción [alerta o activación de riego]. La bomba responde a esta orden y aplica agua o solución de manera controlada.

**Medición**

> Para comprobar el desempeño medimos [variable] utilizando [instrumento]. Realizamos [número] repeticiones y obtuvimos [resultado] [unidades]. Esta medición permite comprobar [caudal, latencia, entrega de mensajes o respuesta del actuador].

**Plataforma e IA**

> En la plataforma observamos las lecturas actuales, el historial y las alertas. EBee utiliza el contexto disponible del cultivo para apoyar la interpretación de los datos y orientar al usuario. Las funciones predictivas que todavía no cuentan con validación de campo se presentan como parte de la evolución del sistema.

**Resultado y TRL**

> Esta prueba demuestra la integración entre sensado, comunicación, análisis y actuación. El prototipo se encuentra en el nivel TRL [nivel], validado en [laboratorio, entorno relevante o entorno real]. La siguiente etapa consiste en realizar pruebas prolongadas con cultivo real, mejorar la calibración y comparar los resultados contra una línea base de riego convencional.

**Cierre**

> ECultivo demuestra cómo una medición del cultivo puede convertirse en una acción concreta para mejorar el manejo del agua y los nutrientes.

## Recomendaciones finales de grabación

- Grabar primero tomas generales con todo el equipo.
- Grabar después tomas cercanas de sensores, lecturas y actuadores.
- Mantener visible la lectura de los instrumentos durante algunos segundos.
- Evitar que las manos o cables cubran los componentes importantes.
- Usar subtítulos sincronizados con la explicación.
- Grabar el audio cerca del micrófono, sin ventiladores ni maquinaria cerca.
- Hacer una prueba completa antes de la grabación definitiva.
- Revisar que el video técnico muestre una operación real, no únicamente capturas o diapositivas.
- Verificar que los enlaces de Drive tengan acceso libre para el jurado.
x|