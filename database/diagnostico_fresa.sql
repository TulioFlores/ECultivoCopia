-- Solo lectura: no ejecuta modelos ni publica órdenes MQTT.
BEGIN TRANSACTION READ ONLY;
SELECT d.id, d.alias, d.mac_address, d.estado_activo, e.nombre_cientifico,
       d.ultima_conexion, m.tiempo AS ultima_medicion, m.hum_tierra,
       p.prediccion, p.confianza, p.accion_sugerida
FROM dispositivos d JOIN especies e ON e.id=d.especie_id
LEFT JOIN LATERAL (SELECT tiempo,hum_tierra FROM perfiles_medicion
  WHERE dispositivo_id=d.id ORDER BY tiempo DESC LIMIT 1) m ON TRUE
LEFT JOIN LATERAL (SELECT prediccion,confianza,accion_sugerida FROM predicciones_historial
  WHERE dispositivo_id=d.id ORDER BY tiempo DESC LIMIT 1) p ON TRUE
WHERE e.nombre_cientifico ILIKE '%Fragaria%' OR d.alias ILIKE '%fresa%';
SELECT d.id, d.alias, cs.codigo, ep.valor_optimo
FROM dispositivos d JOIN especies e ON e.id=d.especie_id
JOIN especie_parametros ep ON ep.especie_id=e.id
JOIN catalogo_sensores cs ON cs.id=ep.sensor_id
WHERE e.nombre_cientifico ILIKE '%Fragaria%' OR d.alias ILIKE '%fresa%'
ORDER BY d.id,cs.codigo;
COMMIT;
