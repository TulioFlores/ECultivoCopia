# Automático de demostración — solo agua

Web y app tienen dos botones: Activar riego automático y Activar fertilización
automática. Al activarlos se convierten en Desactivar / volver a manual. No hay
inputs ni armado adicional. Activar cualquiera inicia lecturas a 5 s.

## Condiciones fijas de prueba

Definidas en `backend/src/services/waterOnlyRules.ts`. **No representan valores
óptimos para fresa ni autorizan uso con fertilizantes.**

- Humedad <20 durante tres lecturas: demanda de riego. Se mantiene hasta >=40.
- N <10: B1; P <10: B2; K <10: B3. Tres lecturas por canal, parada >=15.
  Son números sobre la lectura reportada por el sensor, no una interpretación
  agronómica del contenido de nutrientes. Humedad no activa fertilización.
- Valores ausentes, no numéricos o fuera de rango detienen ese canal.
- Pulsos locales de 2 s, una bomba a la vez. Al menos 10 s entre inicios del mismo
  canal. Selección rotativa para no dejar sin turno a un nutriente.
- Máximo por sesión: 10 pulsos de agua y 3 por nutriente. Sesión de 5 minutos;
  datos ausentes más de 20 s cancelan. Al agotar pulsos deja de bombear aunque
  siga bajo: desactivar ambos controles y rearmar para otra prueba supervisada.
- Volver a manual envía apagados y excluye ese grupo del algoritmo; si el otro
  sigue habilitado, conserva su presupuesto y duración. No se pasa a IA real.

## Despliegue y prueba

No migraciones, no firmware nuevo. Una sola instancia del backend y
`DEMO_ENABLED=true`. Desplegar web/app actualizadas. Usar exclusivamente agua,
salidas a recipientes y supervisión. Confirmar primero pulsos, parada manual,
humedad suficiente y pérdida de conexión. No se han activado bombas ni desplegado
en VPS desde esta tarea.

El firmware existente apaga cada dosis con esp_timer. La lógica corre en backend;
las lecturas/órdenes remotas no son instantáneas ni hay confirmación eléctrica.
Al salir de ambos automáticos se restaura el intervalo anterior. Si el proceso
se reinicia pierde los ajustes y el intervalo anterior (RAM); restaurar ese
intervalo manualmente. Al perder solo MQTT, se intenta restaurar al reconectar.

Para retirar la prueba: desactivar ambos botones con conexión, configurar
`DEMO_ENABLED=false`, reiniciar. No hay cambios de base de datos que revertir.
