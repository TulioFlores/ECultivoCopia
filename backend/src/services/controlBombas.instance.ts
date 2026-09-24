import mqttClient from '../config/mqtt.js';
import { getAutomation } from './automationMemory.js';
import { ControlBombas } from './controlBombas.js';
export const controlBombas = new ControlBombas((topic, accion) => new Promise<void>((resolve, reject) => {
  if (!mqttClient.connected) return reject(new Error('MQTT desconectado'));
  mqttClient.publish(topic, accion, { qos: 1, retain: false }, error => error ? reject(error) : resolve());
}), async (mac, bomba) => {
  const config = getAutomation(mac);
  // La secuencia de demo usa pulsos locales; la IA no debe interferir.
  if (!config || config.modo_demostracion) return false;
  return bomba === 'B_NORMAL' ? config.riego_automatico : ['B1', 'B2', 'B3'].includes(bomba) && config.fertilizacion_automatica;
});
