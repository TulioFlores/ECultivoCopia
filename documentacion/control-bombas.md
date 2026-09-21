# Control unificado de bombas

La app web y movil siguen usando POST /api/dispositivos/:id/control.
Las rutas antiguas /bomba y /led requieren autenticacion y propiedad del dispositivo.
Solo ControlBombas publica ordenes fisicas; el simulador sigue siendo un receptor.
Las ordenes automaticas del backend tambien pasan por ControlBombas.

Prioridades por MAC y bomba:
- Una orden manual pausa la IA para esa bomba, incluso despues de OFF o de terminar una dosis.
- Durante una dosis no se acepta otra dosis ni ON. OFF manual puede cancelarla.
- Reanudar explicitamente con accion B_NORMAL_AUTO o B1_AUTO–B4_AUTO por el endpoint de control autenticado. Primero envia OFF; no enciende por si mismo. No hay boton de reanudacion en la interfaz todavia.
- Las dosis IA tienen una pausa de 30 minutos por bomba; los canales son independientes.

El worker Python publica solicitudes en cultivo/solicitudes/ia, nunca comandos fisicos.
No escribe estado ON en actuadores por una recomendacion; no equivale a confirmacion fisica.
Las solicitudes incluyen HMAC, identificador unico y timestamp (vigencia 60 segundos).
Configurar el mismo secreto largo y aleatorio ACTUATOR_REQUEST_SECRET en backend/.env
 y en el .env de la raiz usado por Docker Compose para pasarlo a ml_service.
Sin ese secreto se omiten las solicitudes del worker; la IA interna del backend sigue su ruta existente.
Desplegar backend y ml_service juntos para evitar que un worker viejo siga publicando directamente.

Validacion: tests/controlBombas.test.ts y tests/dosificacion.test.ts.

Limites de esta etapa: usar una sola instancia del backend. Bloqueos, cooldowns y
 temporizadores viven en memoria y se pierden al reiniciar. No habilitar operacion
 desatendida hasta persistirlos e implementar confirmacion y apagado local en ESP32.
MQTT confirma el broker, no el rele. Las ACL del broker deben impedir que otros
 clientes publiquen en cultivo/actuadores/* y cultivo/bomba/*; este cambio no configura ACL.
La prediccion interna y el worker siguen siendo productores distintos de recomendaciones;
la validacion de modelos y el modo automatico por planta son etapas posteriores.
