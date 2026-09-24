export type AutomationConfig = {
  riego_automatico: boolean; fertilizacion_automatica: boolean; modo_demostracion: boolean;
  demo_humedad_baja: number | null; demo_humedad_alta: number | null;
};
const configs = new Map<string, AutomationConfig>();
const busy = new Set<string>();
export function getAutomation(mac: string): AutomationConfig {
  return { ...(configs.get(mac) ?? { riego_automatico: false, fertilizacion_automatica: false,
    modo_demostracion: false, demo_humedad_baja: null, demo_humedad_alta: null }) };
}
export function setAutomation(mac: string, config: AutomationConfig) { configs.set(mac, { ...config }); }
export function disableAutomation(mac: string) {
  setAutomation(mac, { ...getAutomation(mac), riego_automatico: false, fertilizacion_automatica: false, modo_demostracion: false });
}
export async function withAutomationLock(mac: string, action: () => Promise<void>, required = true) {
  if (busy.has(mac)) {
    if (required) throw new Error('Configuración en curso. Reintenta en unos segundos.');
    return;
  }
  busy.add(mac);
  try { await action(); } finally { busy.delete(mac); }
}
