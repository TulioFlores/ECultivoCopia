# ECultivo - Tablero de Tareas

## 🔴 ML: Dataset y Datos

### 1. Expandir el dataset con los 13 sensores
**Descripcion:** El dataset actual solo usa 7 de 13 sensores disponibles. Modificar `generar_dataset.py` para incluir `temp_tierra`, `lluvia`, `nitrogeno`, `fosforo`, `potasio` y `salinidad` como columnas. Generar datos sinteticos realistas para estas 6 variables adicionales basandose en rangos agronomicos reales (ej: nitrogeno 20-200 ppm, fosforo 10-80 ppm, potasio 100-400 ppm).
- **Archivo:** `generar_dataset.py`, `ml/dataset.csv`
- **Criterio de aceptacion:** El CSV final tiene 13 columnas de sensores + label + horas_para_estres. Se genera un dataset de al menos 15,000 filas.

---

### 2. Balancear las clases del dataset
**Descripcion:** El dataset actual tiene ~55% normal, ~20% estres_hidrico, ~15% exceso_humedad, ~10% poca_luz, ~5% alerta_ph, ~5% alerta_gas. Las clases minoritarias (alerta_ph, alerta_gas) estan sub-representadas. Aplicar tecnicas de balanceo: SMOTE, undersampling de la clase mayoritaria, o generar mas muestras sinteticas para las clases minoritarias hasta alcanzar al menos 15% cada una.
- **Archivo:** `generar_dataset.py`
- **Criterio de aceptacion:** Ninguna clase tiene menos del 12% del dataset. Se imprime la distribucion final de clases.

---

### 3. Enriquecer seeds con datos reales extendidos
**Descripcion:** Los seeds actuales solo tienen 30 dias de datos sinteticos (2880 filas) por dispositivo y solo 50 etiquetas. Crear un script `database/seed_extended.py` que genere 90 dias de datos con variacion estacional realista (temperatura mas alta en "mediodia", humedad mas baja, etc.) y al menos 500 etiquetas de entrenamiento distribuidas en todo el rango.
- **Archivo:** `database/seed_extended.py` (nuevo), `database/seed.sql`
- **Criterio de aceptacion:** Ejecutar el script y verificar que la DB tiene >= 8640 filas por dispositivo con variacion temporal realista.

---

### 4. Agregar campo de prediccion ML y confianza a la tabla lecturas
**Descripcion:** Cuando el inference worker recibe una medicion por MQTT y ejecuta el modelo, guardar la prediccion y la confianza directamente en la tabla `perfiles_medicion` o en una tabla nueva `predicciones_historial` con campos: `dispositivo_id`, `tiempo`, `prediccion`, `confianza`, `accion_sugerida`, `horas_para_estres`, `cluster_id`. Esto permite entrenar modelos con datos reales etiquetados por el modelo anterior.
- **Archivo:** `database/init.sql` (nueva tabla), `ml_service/workers/inference_worker.py`
- **Criterio de aceptacion:** Cada prediccion del worker se guarda en la tabla. Se puede consultar el historial de predicciones por dispositivo.

---

## 🔴 ML: Feature Engineering

### 5. Agregar features temporales al pipeline de entrenamiento
**Descripcion:** Modificar `DatasetBuilder` y `TrainerService` para extraer del campo `tiempo`: hora del dia (0-23), dia de la semana (0-6), mes (1-12), es_noche (booleano basado en luz), es_hora_pico_sol (10am-4pm). Estas features temporales mejoran la precision del modelo porque el comportamiento de los sensores varia con el ciclo dia/noche.
- **Archivo:** `ml_service/services/dataset_builder.py`, `ml_service/services/trainer.py`
- **Criterio de aceptacion:** Las columnas temporales aparecen en el dataframe de entrenamiento y se usan como features.

---

### 6. Agregar features de tendencia (deltas y medias moviles)
**Descripcion:** Para cada sensor, calcular: delta_1h (cambio en ultima hora), delta_6h (cambio en ultimas 6 horas), media_movil_3h (promedio de las 3 ultimas lecturas), desviacion_estandar_6h. Estas features capturan la tendencia (si la humedad esta cayendo, si la temperatura esta subiendo rapido, etc.) y son criticas para el forecaster.
- **Archivo:** `ml_service/services/dataset_builder.py`, `ml_service/services/trainer.py`
- **Criterio de aceptacion:** Por cada sensor base se generan 4 features adicionales. El total de features pasa de 13 a ~65+.

---

## 🔴 ML: Modelos

### 7. Modificar trainer.py para entrenar desde la DB
**Descripcion:** El `TrainerService.entrenar()` actual lee del CSV estatico. Modificar para que use `DatasetBuilder.build()` para construir el dataframe desde la DB del dispositivo especificado. Mantener el CSV como fallback si la DB tiene pocos datos (< 100 filas). Agregar un parametro `usar_db: bool = True` al metodo.
- **Archivo:** `ml_service/services/trainer.py`
- **Criterio de entrenamiento:** Al llamar `POST /train/{dispositivo_id}`, se leen los datos de la DB de ese dispositivo y se entrena. Si hay < 100 filas, se usa el CSV como complemento.

---

### 8. Agregar validacion cruzada y metricas al entrenamiento
**Descripcion:** Modificar el entrenamiento del clasificador para usar 5-fold cross-validation. Guardar las metricas: accuracy, F1-score (macro), precision (macro), recall (macro), y la matriz de confusion. Imprimir las metricas en consola y guardarlas en un archivo `models/metrics_v{version}.json` con timestamp, version del modelo, y numero de muestras usadas.
- **Archivo:** `ml_service/services/trainer.py`
- **Criterio de aceptacion:** Al entrenar se imprime el classification_report completo y se genera un archivo JSON con todas las metricas.

---

### 9. Agregar hyperparameter tuning con RandomizedSearchCV
**Descripcion:** En lugar de usar `n_estimators=100` fijo, implementar un `RandomizedSearchCV` sobre el espacio: `n_estimators` [50, 100, 200, 300], `max_depth` [None, 10, 20, 30], `min_samples_split` [2, 5, 10], `min_samples_leaf` [1, 2, 4]. Usar 3-fold CV y scoring='f1_macro'. Seleccionar los mejores hiperparametros y guardarlos junto con las metricas.
- **Archivo:** `ml_service/services/trainer.py`
- **Criterio de aceptacion:** El entrenamiento prueba al menos 20 combinaciones y se queda con la mejor. Las metricas incluyen los hiperparametros usados.

---

### 10. Reemplazar KMeans con DBSCAN o GaussianMixture
**Descripcion:** KMeans con k=3 arbitrario no es ideal. Cambiar a GaussianMixture con seleccion automatica de k via BIC (probando k de 2 a 8). Alternativamente, probar DBSCAN que detecta ruido/outliers como cluster -1. Guardar el modelo seleccionado y el valor de k optimo en las metricas.
- **Archivo:** `ml_service/services/trainer.py`, `ml_service/services/predictor.py`
- **Criterio de aceptacion:** El modelo de clustering selecciona k automaticamente basado en BIC. El cluster -1 (ruido) se maneja como "lectura anomala" en el predictor.

---

### 11. Implementar modelo LSTM para forecaster de horas hasta estres
**Descripcion:** El `RandomForestRegressor` actual no captura dependencias temporales. Implementar un modelo LSTM (o si LSTM es muy pesado, usar Prophet de Meta) que reciba una secuencia de las ultimas 24 lecturas (cada 15 min = 96 pasos por dia, ventanas de 24 = ~6 valores) y prediga `horas_para_estres`. Guardar como `forecaster_lstm.pkl` o usar ONNX para exportar.
- **Archivo:** `ml_service/services/trainer.py`, `ml_service/services/predictor.py`
- **Criterio de aceptacion:** El nuevo forecaster tiene menor MAE que el RandomForest actual. Se puede cargar y predecir sin problemas.

---

### 12. Agregar modelo de deteccion de anomalias (Isolation Forest)
**Descripcion:** Entrenar un `IsolationForest` con las 13 features de sensores. Este modelo detecta lecturas anomalias que no encajan en ningun patron conocido (ej: sensor defectuoso, dato corrupto, condicion extrema no vistas antes). Agregar al `PrediccionOutput` un campo `es_anomalia: bool` y `score_anomalia: float`.
- **Archivo:** `ml_service/services/trainer.py` (nuevo modelo), `ml_service/services/predictor.py`, `ml_service/api/schemas/perfil.py`
- **Criterio de aceptacion:** Se guarda `anomaly_detector.pkl`. El endpoint `/predict/estres` devuelve si la lectura es anomalia y su score.

---

### 13. Limpiar scripts legacy
**Descripcion:** Eliminar los archivos obsoletos que duplican funcionalidad: `services/entrenaminto.py` (typo en nombre + script viejo), `services/prediccion.py` (usa API vieja), `services/agrupacion.py` (script viejo), `services/uso_de_clustering.py` (script viejo). Verificar que ningun archivo los importa antes de borrar.
- **Archivos:** `ml_service/services/entrenaminto.py`, `ml_service/services/prediccion.py`, `ml_service/services/agrupacion.py`, `ml_service/services/uso_de_clustering.py`
- **Criterio de aceptacion:** Los 4 archivos eliminados. El ML service funciona correctamente sin ellos.

---

## 🟡 ML: Infraestructura

### 14. Implementar versionado de modelos en DB
**Descripcion:** Crear tabla `model_versions` en la DB: `id`, `version` (autoincremental), `tipo` (clasificador/clustering/forecaster/anomaly), `created_at`, `accuracy`, `f1_score`, `precision`, `recall`, `n_samples`, `hyperparams` (JSONB), `file_path`, `active` (booleano). Modificar `TrainerService` para insertar un registro despues de cada entrenamiento y marcar el modelo anterior como `active=false`.
- **Archivo:** `database/init.sql`, `ml_service/services/trainer.py`
- **Criterio de entrenamiento:** Cada entrenamiento crea un registro en `model_versions`. Solo el modelo mas reciente con `active=true` se usa en prediccion.

---

### 15. Crear endpoint de metricas de modelos
**Descripcion:** Crear `GET /api/model/metrics` que devuelva las metricas del modelo activo y el historial de versiones. Crear `GET /api/model/metrics/{version}` para metricas de una version especifica. Estos endpoints son para el backend Node.js, no el ML service.
- **Archivo:** `backend/src/routes/model.routes.ts` (nuevo), `backend/src/controllers/model.controller.ts` (nuevo), `backend/src/models/Model.model.ts` (nuevo)
- **Criterio de aceptacion:** `GET /api/model/metrics` retorna el modelo activo con sus metricas y las ultimas 10 versiones.

---

### 16. Crear endpoint de reentrenamiento manual
**Descripcion:** Crear `POST /api/model/retrain` protegido con auth middleware. Este endpoint llama al ML service `POST /train/{dispositivo_id}` y devuelve el resultado. Permitir especificar `dispositivo_id` en el body. Agregar rate limit de 1 reentrenamiento cada 30 minutos por usuario.
- **Archivo:** `backend/src/routes/model.routes.ts`, `backend/src/controllers/model.controller.ts`
- **Criterio de aceptacion:** Un usuario autenticado puede reentrenar desde la app web/movil. Recibe confirmacion asincrona.

---

### 17. Crear worker de reentrenamiento automatico
**Descripcion:** Crear un worker en `ml_service/workers/retrain_worker.py` que se ejecute cada 24 horas (configurable), lea los ultimos 7 dias de datos de todos los dispositivos activos, y reentrene los modelos si hay >= 200 nuevas filas desde el ultimo entrenamiento. Loggear el resultado.
- **Archivo:** `ml_service/workers/retrain_worker.py` (nuevo), `ml_service/main.py` (agregar al lifespan)
- **Criterio de aceptacion:** El worker se inicia con el ML service, verifica la fecha del ultimo entrenamiento, y reentrena si hay suficientes datos nuevos.

---

## 🟡 Base de Datos

### 18. Agregar CHECK constraints para rangos de sensores
**Descripcion:** Agregar restricciones CHECK a la tabla `perfiles_medicion` para validar rangos logisticos: `hum_tierra BETWEEN 0 AND 100`, `temp_aire BETWEEN -10 AND 60`, `hum_aire BETWEEN 0 AND 100`, `ph BETWEEN 0 AND 14`, `luz BETWEEN 0 AND 150000`, `gas BETWEEN 0 AND 5000`. Esto previene datos corruptos de llegar a la DB.
- **Archivo:** `database/init.sql`
- **Criterio de aceptacion:** INSERTar un valor fuera de rango genera un error. Los datos existentes no se ven afectados.

---

### 19. Crear materialized views para dashboard
**Descripcion:** Crear 3 materialized views: (1) `resumen_dispositivo`: promedio de cada sensor por dispositivo en las ultimas 24h, ultima prediccion, estado del actuador; (2) `tendencia_semanal`: promedios diarios de los ultimos 7 dias por sensor; (3) `alertas_por_severidad`: conteo de alertas por severidad y dispositivo. Refrescar cada 15 minutos con un job o al consultar.
- **Archivo:** `database/init.sql`
- **Criterio de aceptacion:** Las 3 views existen y se pueden consultar. Los datos se actualizan periodicamente.

---

### 20. Implementar politiquea de retencion de datos
**Descripcion:** Configurar compresion automatica de TimescaleDB para datos mayores a 30 dias (ya parcialmente configurado). Agregar un job que ejecute `SELECT drop_chunks('perfiles_medicion', INTERVAL '180 dias')` mensualmente para eliminar datos muy antiguos. Mantener siempre las ultimas 24h sin comprimir para consultas rapidas.
- **Archivo:** `database/init.sql`, o script de migracion
- **Criterio de aceptacion:** Datos > 30 dias estan comprimidos, datos > 180 dias se eliminan automaticamente.

---

## 🟢 App Web

### 21. Mostrar prediccion ML y confianza en la pantalla de dispositivo
**Descripcion:** En `PlantaDetailCard` o `StatusBanner`, mostrar la prediccion actual del modelo (ej: "Estress Hidrico"), la confianza (barra de progreso o porcentaje), las horas para estres (countdown), y el cluster (emoji o badge). Conectar con el endpoint `GET /api/dispositivos/:id` que ya retorna esta info via `DispositivoModel.detalle()`.
- **Archivos:** `ecultivo-web/components/Planta/PlantaDetailCard.tsx`, `ecultivo-web/components/Planta/StatusBanner.tsx`
- **Criterio de aceptacion:** La pantalla de dispositivo muestra prediccion, confianza, horas para estres y cluster en tiempo real.

---

### 22. Agregar grafica de prediccion del forecaster
**Descripcion:** Crear un componente `ForecastChart` que muestre en el eje X las proximas horas (0, 1, 2, ... hasta el tiempo estimado de estres) y en el eje Y las horas restantes. Marcar con color rojo cuando quedan < 4 horas. Mostrar una linea de tendencia basada en las ultimas predicciones del forecaster. Usar el componente `LineChart` existente o crear uno nuevo.
- **Archivos:** `ecultivo-web/components/Charts/ForecastChart.tsx` (nuevo), `ecultivo-web/components/AnalyticsScreen/`
- **Criterio de aceptacion:** En la pantalla de analytics o detalle del dispositivo hay una grafica que muestra la tendencia de horas hasta estres con alerta visual cuando es critico.

---

### 23. Agregar comparacion historica de sensores
**Descripcion:** En la pantalla de analytics, agregar un toggle "Comparar con periodo anterior" que muestre en la grafica los datos de la semana/mes actual superpuestos con los de la semana/mes anterior (linea punteada). Esto permite al usuario ver si la humedad promedio subio o bajo, si la temperatura es igual a la anterior, etc. Crear endpoint `GET /api/sensores/:id/comparar?periodo=semanal` en el backend.
- **Archivos:** `ecultivo-web/components/Charts/MultiLineChart.tsx`, `backend/src/models/Sensor.model.ts`, `backend/src/controllers/sensor.controller.ts`
- **Criterio de aceptacion:** Hay un toggle que muestra dos lineas en la grafica: periodo actual y anterior, con leyenda clara.

---

### 24. Mostrar sistema experto de diagnosticos en app web
**Descripcion:** La pantalla `doctor-ebee` ya existe pero solo tiene el chatbot. Agregar una seccion donde el usuario pueda seleccionar sintomas de una lista (checkboxes agrupados por categoria: hojas, tallo, fruto, suelo, plaga) y obtener un diagnostico del sistema experto Prolog via `POST /expert/diagnosticar`. Mostrar el resultado con imagen de la abeja (normal/diagnostic/pensando).
- **Archivos:** `ecultivo-web/app/(protected)/doctor-ebee/page.tsx`, `ecultivo-web/components/` (nuevo componente)
- **Criterio de aceptacion:** El usuario puede seleccionar sintomas y recibir un diagnostico del sistema experto con la interfaz de la abeja.

---

## 🟢 App Movil

### 25. Implementar notificaciones push
**Descripcion:** Configurar `expo-notifications` con un provider (Expo Push Notifications o FCM). Cuando el inference worker detecte una alerta de severidad "alta" o "critica", enviar una push notification al usuario dueño del dispositivo. Crear endpoint `POST /api/notifications/register-push` que guarde el Expo Push Token del usuario. Modificar el ML service worker para llamar al backend cuando hay alerta critica.
- **Archivos:** `expo-app/hooks/` (nuevo useNotifications hook), `expo-app/app/_layout.tsx`, `backend/src/routes/notification.routes.ts` (nuevo), `ml_service/workers/inference_worker.py`
- **Criterio de aceptacion:** El usuario recibe notificacion push en su telefono cuando hay alerta critica (estres hidrico, gas peligroso, pH critico).

---

### 26. Mostrar predicciones ML en pantalla de dispositivo movil
**Descripcion:** En la pantalla de detalle del dispositivo en la app movil, agregar cards que muestren: (1) Estado de salud actual con badge de color (verde=normal, amarillo=advertencia, rojo=peligro); (2) Horas para estres con countdown circular; (3) Nivel de confianza del modelo; (4) Ultimo diagnostico del sistema experto si existe. Conectar con el mismo endpoint del backend.
- **Archivos:** `expo-app/app/` (pantalla de dispositivo), `expo-app/components/`
- **Criterio de aceptacion:** La pantalla muestra el estado de salud ML, countdown de horas para estres, y diagnostico del sistema experto.

---

### 27. Agregar exportacion de datos del historial
**Descripcion:** Agregar un boton "Exportar" en la pantalla de historial/analytics que genere un CSV con las lecturas del dispositivo en un rango de fechas seleccionable. Crear endpoint `GET /api/sensores/:id/export?desde=...&hasta=...&formato=csv` en el backend que devuelva el archivo. En la app movil, usar `Sharing` de Expo para enviar el CSV por email/WhatsApp.
- **Archivos:** `backend/src/routes/sensor.routes.ts`, `backend/src/controllers/sensor.controller.ts`, `expo-app/app/` (pantalla de historial)
- **Criterio de aceptacion:** El usuario puede exportar sus datos en CSV y compartirlos desde la app movil.

---

## ⚪ Mantenimiento

### 28. Corregir memory leak en inference worker
**Descripcion:** El `inference_worker.py` crea `db = SessionLocal()` sin un bloque `try/finally` para cerrar la conexion. Si ocurre una excepcion antes de `db.close()`, la conexion queda abierta. Envolver todo el bloque `on_message` en `try/finally` y agregar `db.close()` en el `finally`. Ademas, considerar usar context manager.
- **Archivo:** `ml_service/workers/inference_worker.py`
- **Criterio de aceptacion:** Las conexiones a la DB se cierran correctamente incluso si hay excepciones. No hay conexiones colgadas en `pg_stat_activity`.

---

### 29. Sincronizar features entre backend y ML service
**Descripcion:** El backend en `iot.service.ts` ejecuta predicciones inline con su propia logica, mientras el ML service tiene el `predictor.py`. Asegurar que ambos usen las mismas features y la misma logica de fallback (valores por defecto). Idealmente, el backend deberia llamar al ML service en vez de duplicar la logica. Crear un endpoint interno `POST /predict/internal` que el backend llame.
- **Archivos:** `backend/src/services/iot.service.ts`, `ml_service/api/routes/predict.py`
- **Criterio de aceptacion:** El backend delega las predicciones al ML service. No hay logica duplicada.

---

### 30. Documentar metricas de los modelos en README
**Descripcion:** Actualizar el README o crear `ml_service/METRICS.md` con las metricas actuales de cada modelo, cuando se ultimo entrenamiento, que features usa, que accuracy/F1 tiene, y como reentrenar. Esto es util para mantener un registro historico de la evolucion del modelo.
- **Archivo:** `ml_service/METRICS.md` (nuevo)
- **Criterio de aceptacion:** El documento describe los 4 modelos, sus features, metricas, y como reentrenarlos.
