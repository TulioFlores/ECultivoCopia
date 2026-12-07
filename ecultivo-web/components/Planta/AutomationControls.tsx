"use client";
import { useEffect, useRef, useState } from 'react';
import { csrfFetch } from '@/lib/csrf';
type Config = {
  riego_automatico: boolean;
  fertilizacion_automatica: boolean;
  modo_demostracion: boolean;
  ml_activo: boolean;
};
export default function AutomationControls({ dispositivoId, refreshKey = 0 }: { dispositivoId: string; refreshKey?: number }) {
  const [config, setConfig] = useState<Config | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const version = useRef(0);
  const pending = useRef(false);
  const mounted = useRef(true);
  async function request(body?: object) {
    const res = await csrfFetch(`/api/dispositivos/${encodeURIComponent(dispositivoId)}/automatizacion`, {
      method: body ? 'POST' : 'GET', cache: 'no-store', credentials: 'include',
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
    const text = await res.text();
    let json: { datos: Config; mensaje?: string } | null = null;
    try { json = text ? (JSON.parse(text) as { datos: Config; mensaje?: string }) : null; } catch { json = null; }
    if (!res.ok) throw new Error(json?.mensaje || `Error de conexión (${res.status})`);
    if (!json) throw new Error('Respuesta inválida del servidor');
    return json;
  }
  useEffect(() => {
    mounted.current = true;
    let active = true;
    async function load() {
      if (pending.current) return;
      const revision = version.current;
      try { const data = await request(); if (active && revision === version.current) setConfig(data.datos); }
      catch (e) { if (active && revision === version.current) { setConfig(null); setMessage(e instanceof Error ? e.message : 'Error de conexión'); } }
    }
    void load(); const timer = setInterval(load, 5000);
    return () => { active = false; mounted.current = false; clearInterval(timer); };
    // Each instance is keyed by device ID in IrrigationPanel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispositivoId, refreshKey]);
  async function toggle(key: keyof Config) {
    if (!config || pending.current) return;
    pending.current = true; version.current++; setBusy(true); setMessage('');
    try { const data = await request({ [key]: !config[key] }); if (mounted.current) { setConfig(data.datos); setMessage(data.mensaje ?? 'Configuración aplicada'); } }
    catch (e) { if (mounted.current) { setConfig(null); setMessage(e instanceof Error ? e.message : 'Error de conexión'); } }
    finally { pending.current = false; if (mounted.current) setBusy(false); }
  }
  const mlActivo = Boolean(config?.ml_activo);
  return <section aria-label="Automatización ML" className="mb-6 space-y-3 rounded-2xl border border-outline-subtle bg-surface-hover p-4">
    <div className="flex items-center justify-between gap-3">
      <h4 className="font-bold text-content-main">Automatización ML</h4>
      <span className={`rounded-full px-3 py-1 text-xs font-bold ${mlActivo ? 'bg-green-100 text-green-800' : 'bg-zinc-200 text-zinc-700'}`}>
        {mlActivo ? 'ACTIVA' : 'DESACTIVADA'}
      </span>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      {(['riego_automatico','fertilizacion_automatica'] as const).map(key => {
        const activo = key === 'riego_automatico'
          ? mlActivo
          : Boolean(config?.fertilizacion_automatica && !config?.modo_demostracion);
        return <button type="button" key={key} aria-pressed={activo} disabled={!config || busy} onClick={() => void toggle(key)} className={`rounded-xl px-4 py-3 text-sm font-bold text-white disabled:opacity-50 ${activo ? 'bg-red-700' : 'bg-green-700'}`}>
          {key === 'riego_automatico' ? (activo ? 'Desactivar riego ML' : 'Activar riego ML') : (activo ? 'Desactivar fertilización ML' : 'Activar fertilización ML')}
        </button>;
      })}
    </div>
    {config?.modo_demostracion && <p className="text-sm font-semibold text-amber-700">El modo demostración está activo; las órdenes ML están bloqueadas.</p>}
    <p role="status" className="text-sm text-content-main">{busy ? 'Aplicando cambio…' : message}</p>
  </section>;
}
