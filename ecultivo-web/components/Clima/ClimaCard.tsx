'use client';
import { useCallback, useEffect, useState } from 'react';
import { climaRequest, configuracionInicial, fechaClima, valorClima, type ClimaCultivo } from '@/lib/clima';
import UbicacionCultivo from './UbicacionCultivo';

export default function ClimaCard({ dispositivoId }: { dispositivoId: string }) {
  const [data, setData] = useState<ClimaCultivo | null>(null);
  const [config, setConfig] = useState(configuracionInicial);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setBusy(true); setError('');
    try { const result = await climaRequest<ClimaCultivo>(`/dispositivos/${dispositivoId}/clima`); setData(result); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo cargar');
      setData(prev => prev ? { ...prev, clima: prev.clima ? { ...prev.clima, desactualizado: true } : null,
        avisos: ['No se pudo actualizar el pronóstico. Los datos mostrados son de una consulta anterior.'] } : null);
    }
    finally { setBusy(false); }
  }, [dispositivoId]);
  useEffect(() => { setData(null); setEditing(false); void load(); const interval = setInterval(() => void load(), 30 * 60_000); return () => clearInterval(interval); }, [load]);
  async function save() {
    setBusy(true); setError('');
    try { await climaRequest(`/dispositivos/${dispositivoId}/ubicacion`, 'PUT', config); setEditing(false); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar'); } finally { setBusy(false); }
  }
  const clima = data?.clima;
  return <section className="rounded-2xl border border-gray-200 p-5 space-y-4" style={{ background: 'var(--color-surface)' }}>
    <div className="flex flex-wrap justify-between gap-2"><h2 className="text-lg font-bold">Clima del cultivo</h2>
      <button type="button" className="text-sm text-green-700 underline disabled:opacity-50" disabled={busy} onClick={() => { setConfig(data?.configuracion ?? configuracionInicial); setEditing(!editing); }}>{editing ? 'Cerrar edición' : data?.ubicacion ? 'Editar ubicación' : 'Añadir ubicación'}</button></div>
    {busy && <p role="status">Cargando…</p>}
    {error && <p role="alert" className="text-amber-700 text-sm">{error}</p>}
    {editing && <div className="space-y-3"><UbicacionCultivo value={config} onChange={setConfig} /><button type="button" disabled={busy} className="rounded-lg bg-green-700 px-4 py-2 text-white disabled:opacity-50" onClick={save}>Guardar cambios en la planta</button></div>}
    {data && !data.ubicacion && <p className="text-sm text-gray-500">Añade una ubicación para consultar el pronóstico.</p>}
    {data?.ubicacion && <p className="text-sm">{data.ubicacion.nombre} · {data.configuracion.tipo_espacio}{data.configuracion.recibe_lluvia ? ' · Recibe lluvia' : ' · Sin lluvia directa'}</p>}
    {data?.error_clima && <p className="text-sm text-amber-700">{data.error_clima}</p>}
    {clima && <>
      <p className="text-xs text-gray-500">Clima exterior estimado · {clima.zona_horaria}</p>
      <div className="grid grid-cols-2 gap-3"><div><p className="text-3xl font-bold">{valorClima(clima.actual.temperatura, ' °C')}</p><p className="text-xs">Temperatura del aire</p></div>
        <div className="text-sm space-y-1"><p>Humedad ambiental: {valorClima(clima.actual.humedad, '%')}</p><p>Viento: {valorClima(clima.actual.viento, ' km/h')}</p></div></div>
      <p className="text-xs text-gray-500">Consultado: {fechaClima(clima.actualizado_en, clima.zona_horaria)} {fechaClima(clima.actualizado_en, clima.zona_horaria, true)}{clima.desactualizado ? ' · Desactualizado' : ''}</p>
      {data.avisos.map(a => <p key={a} className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{a}</p>)}
      <details><summary className="cursor-pointer font-semibold">Próximas 24 horas</summary><div className="flex gap-3 overflow-x-auto py-3">{clima.horas.map(h => <div key={h.tiempo} className="min-w-24 rounded-lg border p-2 text-sm"><p>{fechaClima(h.tiempo, clima.zona_horaria, true)}</p><strong>{valorClima(h.temperatura, ' °C')}</strong><p>{valorClima(h.probabilidad_lluvia, '% lluvia')}</p><p>{valorClima(h.precipitacion, ' mm')}</p></div>)}</div></details>
      <details><summary className="cursor-pointer font-semibold">Pronóstico de 7 días</summary><ul className="space-y-2 pt-2">{clima.dias.map(d => <li key={d.tiempo} className="border-b pb-2 text-sm"><strong>{fechaClima(d.tiempo, clima.zona_horaria)}</strong><p>{valorClima(d.minima, ' °C')} / {valorClima(d.maxima, ' °C')} · {valorClima(d.probabilidad_lluvia, '% lluvia')} · {valorClima(d.precipitacion, ' mm')}</p></li>)}</ul></details>
      <p className="text-xs text-gray-500">Avisos generales orientativos. No modifican el riego automático.</p>
    </>}
    <div className="flex justify-between text-xs"><a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">Datos meteorológicos: Open-Meteo</a><button type="button" disabled={busy} className="underline" onClick={load}>Actualizar</button></div>
  </section>;
}
