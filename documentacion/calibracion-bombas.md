# Dosificacion manual

## Secuencia vigente en el backend

Las ordenes manuales DOSIFICAR ahora publican B_NORMAL_ON o B1_ON–B4_ON
y programan el correspondiente OFF en el backend, incluso si se cierra la app.
200 ml corresponden a 26000 ms. OFF manual cancela el temporizador.
Otra dosis u ON en la misma bomba se rechaza mientras hay una dosis pendiente.
Los fallos de publicacion de OFF se reintentan cada segundo.

El temporizador esta en memoria: reiniciar el backend lo pierde; usar una sola
instancia. MQTT confirma publicacion al broker, no apagado fisico. Otros
controladores automaticos pueden interferir con estas ordenes. Los temporizadores
del firmware descritos abajo solo se activan con mensajes DOSIFICAR JSON;
no respaldan esta nueva secuencia de comandos ON/OFF.


## Firmware y apagado

Cargar de nuevo ESP32/espdesplegado/espdesplegado.ino en el dispositivo real.
El temporizador esp_timer apaga el GPIO aunque el loop espere sensores o red.
El sketch esplocal solo implementa dosificacion de riego.
Se rechazan nuevas dosis mientras la anterior siga activa, sin prolongarla.
OFF detiene la dosis y ON no cancela una dosis en curso.

Despues de una dosis de riego se ignoran los ON automaticos del topic de bomba
para evitar un reencendido que parezca sobredosificacion. Un ON manual, una vez
terminada la dosis, libera este bloqueo. El bloqueo no persiste tras reiniciar.

Verificacion fisica pendiente: recoger 200 ml en un recipiente, comprobar el
apagado a los 26 s, repetir con perdida de WiFi durante la dosis y comprobar
que un OFF manual la detiene antes. Repetir por canal de nutrientes.
El volumen sigue sujeto al caudal real y a la polaridad/cableado del rele.

Caudal inicial para riego y B1–B4: 200 ml / 26 s, sin redondear (7.692307692 ml/s).
200 ml producen una orden de 26000 ms; 100 ml, 13000 ms; 500 ml, 65000 ms.
Es una estimacion por tiempo, no una medicion del volumen entregado.

Cada bomba puede sobrescribir su calibracion en el entorno del backend:

```env
DOSIFICACION_RIEGO_ML_POR_SEGUNDO=7.6923076923076925
DOSIFICACION_B1_ML_POR_SEGUNDO=7.6923076923076925
DOSIFICACION_B2_ML_POR_SEGUNDO=7.6923076923076925
DOSIFICACION_B3_ML_POR_SEGUNDO=7.6923076923076925
DOSIFICACION_B4_ML_POR_SEGUNDO=7.6923076923076925
```

Estas variables sustituyen RIEGO_BOMBA_ML_POR_SEGUNDO para las ordenes manuales.
Medir cada bomba por separado y usar ml medidos / segundos medidos. Reiniciar
el backend despues de cambiar el entorno. La fertilizacion automatica del
servicio ML conserva su configuracion independiente.

Se conserva el limite de 120 segundos del firmware: las dosis mayores se rechazan
sin publicar MQTT, en vez de recortarlas silenciosamente. Con el caudal inicial,
1000 ml requieren 130 segundos y deben dividirse en dosis menores.

El boton unico muestra el estado estimado segun la ultima orden enviada desde
esa pantalla. Al abrirla se desconoce el estado y permite apagar primero.
La dosificacion vuelve al estado apagado al finalizar la duracion enviada por
el servidor. No confirma recepcion fisica ni sincroniza ordenes de otros clientes
o del riego automatico; eso requiere telemetria de actuadores desde el ESP32.
