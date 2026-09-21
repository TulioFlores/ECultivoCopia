import mqttClient from '../config/mqtt.js';
import { ControlBombas } from './controlBombas.js';
export const controlBombas = new ControlBombas((topic, accion) => new Promise<void>((resolve, reject) => {
  if (!mqttClient.connected) return reject(new Error('MQTT desconectado'));
  mqttClient.publish(topic, accion, { qos: 1, retain: false }, error => error ? reject(error) : resolve());
}));
