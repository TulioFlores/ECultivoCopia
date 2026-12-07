import mqtt from '../config/mqtt.js';
import { getAutomation, disableAutomation, withAutomationLock } from './automationMemory.js';
import { createWaterOnlyState, decideWaterOnly, type WaterOnlyState } from './waterOnlyRules.js';

let ready = false;
let maintenance: Promise<void> | undefined;
const sessions = new Map<string, WaterOnlyState>();
const previousIntervals = new Map<string, number>();
const pumps = ['B_NORMAL', 'B1', 'B2', 'B3', 'B4'];
function publish(mac: string, payload: string, config = false) {
  return new Promise<void>((resolve, reject) => {
    if (!mqtt.connected) { reject(new Error('MQTT desconectado')); return; }
    // QoS 0 + queueQoSZero:false: never replay a pulse after reconnection.
    mqtt.publish(`cultivo/${config ? 'config' : 'actuadores'}/${mac}`, payload,
      { qos: 0, retain: false }, error => error ? reject(error) : resolve());
  });
}
async function off(mac: string) {
  const results = await Promise.allSettled(pumps.map(pump => publish(mac, `${pump}_OFF`)));
  if (results.some(r => r.status === 'rejected')) throw new Error('No se enviaron todos los apagados');
}
function interval(mac: string, value?: number): Promise<number> {
  return new Promise((resolve, reject) => {
    let finished = false;
    const topic = `cultivo/config/ack/${mac}`;
    const finish = (error?: Error, actual?: number) => {
      if (finished) return;
      finished = true; clearTimeout(timer); mqtt.off('message', listener);
      error ? reject(error) : resolve(actual!);
    };
    const listener = (received: string, data: Buffer, packet: { retain?: boolean }) => {
      if (received !== topic || packet.retain) return;
      try {
        const ack = JSON.parse(data.toString());
        if (!Number.isInteger(ack.intervalo_ms) || ack.intervalo_ms < 5000 || ack.intervalo_ms > 86400000) return;
        // Legacy firmware reports its current interval even for an empty config.
        if (value === undefined ? ack.detalle === 'falta_intervalo' : ack.estado === 'ok' && ack.intervalo_ms === value) finish(undefined, ack.intervalo_ms);
      } catch { /* Invalid acknowledgment. */ }
    };
    const timer = setTimeout(() => finish(new Error('El ESP32 no confirmó el intervalo')), 8000);
    mqtt.on('message', listener);
    mqtt.subscribe(topic, { qos: 0 }, (error, granted) => {
      if (finished) return;
      if (error || granted?.some(g => g.qos === 128)) { finish(error ?? new Error('Suscripción rechazada')); return; }
      void publish(mac, JSON.stringify(value === undefined ? {} : { intervalo_ms: value }), true).catch(finish);
    });
  });
}

// Caller holds the in-process lock. This demo requires ONE backend process.
export async function configurarDemo(mac: string, config: Record<string, number>) {
  // Detener la demo no debe borrar la configuración de automatización ML.
  if (!config.demo_activa) { await stopDemo(mac, false); return; }
  if (process.env.DEMO_ENABLED !== 'true') throw new Error('Demostración deshabilitada. Configura DEMO_ENABLED=true en el backend para usarla.');
  if (!ready || !mqtt.connected) throw new Error('MQTT recuperándose; vuelve a intentar');
  const existing = sessions.get(mac);
  let previous = previousIntervals.get(mac);
  if (previous == null) {
    previous = await interval(mac);
    previousIntervals.set(mac, previous);
  }
  await off(mac);
  await interval(mac, 5000);
  const now = Date.now();
  const state = existing ?? createWaterOnlyState(config.demo_riego === 1, config.demo_npk === 1, now);
  state.water = config.demo_riego === 1; state.npk = config.demo_npk === 1;
  // Switching one group must not reset the other group's pulse budget.
  state.counts = [0,0,0,0]; state.demand = [false,false,false,false];
  sessions.set(mac, state);
}
async function stopDemo(mac: string, deshabilitarAutomatizacion = true) {
  sessions.delete(mac);
  if (deshabilitarAutomatizacion) disableAutomation(mac);
  await off(mac);
  const previous = previousIntervals.get(mac);
  if (previous != null) {
    await interval(mac, previous);
    previousIntervals.delete(mac);
  }
}
async function locked(id: string, action: () => Promise<void>, required = false) {
  await withAutomationLock(id, action, required);
}
export async function cancelDemoForManual(mac: string) {
  if (getAutomation(mac).modo_demostracion || previousIntervals.has(mac)) await locked(mac, () => stopDemo(mac), true);
}
export async function sampleDemo(data: { mac_address: string; hum_tierra?: unknown; nitrogeno?: unknown; fosforo?: unknown; potasio?: unknown; timestamp_ms?: unknown }) {
  if (!ready || !mqtt.connected) return;
  if (!getAutomation(data.mac_address).modo_demostracion) return;
  await locked(data.mac_address, async () => {
    const state = sessions.get(data.mac_address);
    if (!state) return;
    const now = Date.now();
    if (state.lastAt && now - state.lastAt > 20000) { await stopDemo(data.mac_address); return; }
    const decision = decideWaterOnly(state, [data.hum_tierra, data.nitrogeno, data.fosforo, data.potasio], Number(data.timestamp_ms), now);
    if (decision.disarm) { await stopDemo(data.mac_address); return; }
    // State advances in RAM before publishing; restart always disarms.
    await Promise.all(decision.stop.map(i => publish(data.mac_address, `${pumps[i]}_OFF`)));
    const action = decision.pulse;
    if (action >= 0) {
      const payload = action === 0 ? { accion: 'DOSIFICAR_RIEGO', duracion_ms: 2000 } : { accion: 'DOSIFICAR_FERTILIZANTE', canal: action, duracion_ms: 2000 };
      try { await publish(data.mac_address, JSON.stringify(payload)); }
      catch (error) {
        await stopDemo(data.mac_address).catch(() => {});
        throw error;
      }
    }
  });
}
async function recovery(all: boolean) {
  if (all) ready = false;
  for (const mac of new Set([...sessions.keys(), ...previousIntervals.keys()])) await locked(mac, async () => {
    const s = sessions.get(mac);
    if (all || !s || Date.now() >= s.until || Date.now() - (s.lastAt || s.until - 300000) > 20000) {
      try { await stopDemo(mac); } catch (error) { console.error('Restauración demo pendiente:', error); }
    }
  });
  if (all) ready = true;
}
export async function recoverDemo(all = false) {
  if (maintenance) {
    if (!all) return;
    await maintenance;
  }
  maintenance = recovery(all);
  try { await maintenance; } finally { maintenance = undefined; }
}
export function demoDisconnected() { ready = false; }
const watchdog = setInterval(() => { if (mqtt.connected) void recoverDemo().catch(error => console.error('Demo watchdog:', error)); }, 5000);
watchdog.unref();
