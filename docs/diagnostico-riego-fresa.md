# Fresa: diagnóstico y asignación (pasos 1 y 2)

El usuario confirma que las lecturas llegan y las bombas responden manualmente. No se han enviado órdenes físicas desde este diagnóstico. La correspondencia entre cada manguera y canal aún requiere inspección del prototipo.

| Canal MQTT | GPIO espdesplegado | Uso lógico | Líquido para demostración |
|---|---:|---|---|
| B_NORMAL | 5 | Agua / riego | Agua |
| B1 | 4 | Nitrógeno N | Agua |
| B2 | 18 | Fósforo P | Agua |
| B3 | 19 | Potasio K | Agua |
| B4 | 23 | Reserva | Agua, si se prueba |

Los GPIO son señales al controlador/relé, no alimentación directa de bombas. La variante esplocal solo implementa riego; para NPK se debe comprobar que el firmware instalado corresponde a espdesplegado. Etiquetar cada salida según la bomba que respondió al mando manual; no asumir que el cableado coincide con el nombre en pantalla.

## Hallazgos confirmados en el código

- El backend solo manda riego si el clasificador devuelve ACTIVAR_RIEGO y confianza > 0.70. Humedad baja no es un disparador independiente.
- Cada orden manual, incluso OFF o una dosis, pausa la IA de esa bomba en memoria. Se libera con AUTO. La interfaz actual no ofrece ese control. No reanudar a ciegas: las órdenes ON no tienen aquí un límite local garantizado.
- La ruta HTTP /predict/estres no carga los óptimos de especie ni el historial. No ejecuta el fallback basado en especie si falta el modelo. El backend tampoco ejecuta la recomendación nutricional de esa respuesta.
- El worker ML escucha por defecto sensores/+/lecturas, pero el firmware publica cultivo/sensores. Su esquema también requiere dispositivo_id, mientras el mensaje del ESP32 identifica mac_address. No basta cambiar el tópico.
- El worker requiere ACTUATOR_REQUEST_SECRET compartido con el backend para solicitar actuación. La configuración efectiva del VPS no fue inspeccionada.
- La fertilización existente bloquea suelo demasiado seco: es intencional y no debe confundirse con una avería.
- MQTT QoS 1 confirma publicación, no funcionamiento físico. El estado de bombas expuesto por el backend es estimado.

## Parámetros de Fresa en los archivos seed

Fragaria × ananassa: HUM_TIERRA=65, PH=6.4, NITROGENO=20, FOSFORO=25, POTASIO=150. Son valores del proyecto, no una calibración verificada ni una prescripción. El fallback calcularía sequedad por debajo de 48.75 (65×0.75), pero solo si recibe esos óptimos y falta el modelo. El bloqueo nutricional por sequedad sería por debajo de 45.5 (65×0.70).

## Confirmación pendiente en VPS

Desde la raíz del proyecto actualizado:

```sh
docker compose cp database/diagnostico_fresa.sql timescaledb:/tmp/diagnostico_fresa.sql
docker compose exec -T timescaledb psql -U user -d smart_ecultivo -v ON_ERROR_STOP=1 -f /tmp/diagnostico_fresa.sql
docker compose logs --since=30m api ml_service | grep -Ei 'Orden IA|Automatizacion|ACTUADOR|MQTT WORKER|Error|predict'
```

La consulta es de solo lectura. No cambiar óptimos ni habilitar automatización para diagnosticar. Los resultados permiten distinguir clasificación sin acción, baja confianza, especie sin parámetros y bloqueo manual. Un resultado vacío requiere identificar la planta por su UUID y verificar su especie asignada.

No se han añadido interruptores automáticos ni dosis nuevas en esta etapa. No se repiten pulsos remotos porque el usuario ya confirmó la prueba manual. Antes de automatizar faltan el tiempo máximo local, las condiciones de parada y la prueba supervisada de cada salida hacia un recipiente.
