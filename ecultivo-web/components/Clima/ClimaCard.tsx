'use client';
import { useCallback, useEffect, useState } from 'react';
import { climaRequest, configuracionInicial, fechaClima, valorClima, type ClimaCultivo } from '@/lib/clima';
import UbicacionCultivo from './UbicacionCultivo';
import { Thermometer, Droplets, Wind, MapPin, Pencil, RefreshCw, ChevronDown, Clock3, Leaf, CloudRain, CalendarDays } from 'lucide-react';

export default function ClimaCard({ dispositivoId, nombrePlanta = '' }: { dispositivoId: string; nombrePlanta?: string }) {
  const [data, setData] = useState<ClimaCultivo | null>(null);
  const [config, setConfig] = useState(configuracionInicial);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async (forceRefresh = false) => {
    setBusy(true); setError('');
    try { const result = await climaRequest<ClimaCultivo>(`/dispositivos/${dispositivoId}/clima${forceRefresh ? '?refresh=true' : ''}`); setData(result); }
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
  return <section aria-label="Clima del cultivo" className="flex min-w-0 w-full max-w-full flex-col rounded-2xl border border-outline-subtle bg-surface p-5 text-content-main shadow-sm sm:p-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5"><span className="flex size-9 items-center justify-center rounded-xl bg-brand-main/10 text-brand-main"><Thermometer size={19} aria-hidden="true" /></span><h2 className="text-lg font-bold">Clima del cultivo</h2></div>
      <button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-outline-subtle px-2.5 py-2 text-xs font-semibold text-content-muted transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-brand-main disabled:opacity-50" disabled={busy} onClick={() => { setConfig(data?.configuracion ?? configuracionInicial); setEditing(!editing); }}><Pencil size={13} aria-hidden="true" />{editing ? 'Cerrar edición' : data?.ubicacion ? 'Editar ubicación' : 'Añadir ubicación'}</button></div>
    {busy && <p role="status" className="mb-3 flex items-center gap-2 text-sm text-content-muted"><RefreshCw size={14} className="animate-spin" aria-hidden="true" />Cargando…</p>}
    {error && <p role="alert" className="mb-3 rounded-xl bg-amber-50 p-3 text-amber-800 text-sm">{error}</p>}
    {editing && <div className="space-y-3"><UbicacionCultivo nombrePlanta={nombrePlanta} value={config} onChange={setConfig} /><button type="button" disabled={busy} className="w-full rounded-xl bg-brand-main px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-main/90 focus-visible:outline-2 focus-visible:outline-brand-main disabled:opacity-50" onClick={save}>Guardar cambios en la planta</button></div>}
    {data && !data.ubicacion && <div className="my-3 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-subtle bg-bg-main px-5 py-9 text-center"><MapPin size={28} className="text-brand-main" aria-hidden="true" /><p className="max-w-64 text-sm text-content-muted">Añade una ubicación para consultar el pronóstico.</p></div>}
    {data?.ubicacion && <div className="mb-4 mt-1 flex items-start gap-2 text-sm text-content-muted"><MapPin size={15} className="mt-0.5 shrink-0 text-brand-main" aria-hidden="true" /><p className="break-words">{data.ubicacion.nombre} · {data.configuracion.tipo_espacio}{data.configuracion.recibe_lluvia ? ' · Recibe lluvia' : ' · Sin lluvia directa'}</p></div>}
    {data?.error_clima && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{data.error_clima}</p>}
    {clima && <>
      <div className="rounded-2xl border border-brand-main/10 bg-gradient-to-br from-brand-main/10 via-brand-main/5 to-transparent p-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-brand-main">Clima exterior estimado</p>
        <div className="mt-3 flex items-center justify-between gap-3"><div><p className="text-5xl font-semibold tracking-tight tabular-nums">{valorClima(clima.actual.temperatura, ' °C')}</p><p className="mt-2 text-xs text-content-muted">Temperatura del aire</p></div><Thermometer size={44} strokeWidth={1.25} className="shrink-0 text-brand-main/60" aria-hidden="true" /></div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-brand-main/10 pt-4">
          <div className="flex items-center gap-2"><Droplets size={18} className="shrink-0 text-sky-600" aria-hidden="true" /><div><p className="text-[10px] text-content-muted">Humedad ambiental</p><p className="text-sm font-bold tabular-nums">{valorClima(clima.actual.humedad, '%')}</p></div></div>
          <div className="flex items-center gap-2"><Wind size={18} className="shrink-0 text-teal-600" aria-hidden="true" /><div><p className="text-[10px] text-content-muted">Viento</p><p className="text-sm font-bold tabular-nums">{valorClima(clima.actual.viento, ' km/h')}</p></div></div>
        </div>
      </div>
      <div className="my-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-content-muted"><Clock3 size={12} className="mt-0.5 shrink-0" aria-hidden="true" /><p><span className="block">Dato meteorológico: {fechaClima(clima.dato_actualizado_en, clima.zona_horaria)} · {fechaClima(clima.dato_actualizado_en, clima.zona_horaria, true)}</span><span className="block">Consultado por ECultivo: {fechaClima(clima.actualizado_en, clima.zona_horaria)} · {fechaClima(clima.actualizado_en, clima.zona_horaria, true)}</span><span className="block break-all">{clima.zona_horaria}{clima.desactualizado ? ' · Desactualizado' : ''}</span></p></div>
      {data.avisos.length > 0 && <div className="mb-4 rounded-xl border border-outline-subtle bg-bg-main p-4"><p className="mb-2 flex items-center gap-2 text-xs font-bold text-brand-main"><Leaf size={14} aria-hidden="true" />Para tu cultivo</p><div className="space-y-2">{data.avisos.map(a => <p key={a} className="text-xs leading-relaxed text-content-muted">{a}</p>)}</div></div>}
      <details className="group mb-3 min-w-0 max-w-full rounded-xl border border-outline-subtle px-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden"><Clock3 size={16} className="text-brand-main" aria-hidden="true" />Próximas 24 horas<ChevronDown size={16} className="ml-auto shrink-0 text-content-muted transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
        <div role="region" aria-label="Pronóstico por horas" tabIndex={0} className="flex w-full min-w-0 max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-3 pt-1 focus-visible:outline-2 focus-visible:outline-brand-main">
          {clima.horas.map(h => <div key={h.tiempo} className="w-28 shrink-0 space-y-2 rounded-xl border border-outline-subtle bg-bg-main p-3"><p className="text-[10px] font-medium text-content-muted">{fechaClima(h.tiempo, clima.zona_horaria, true)}</p><p className="text-lg font-bold tabular-nums">{valorClima(h.temperatura, ' °C')}</p><p className="flex items-center gap-1 text-[10px] text-sky-700"><Droplets size={12} aria-hidden="true" />{valorClima(h.probabilidad_lluvia, '% lluvia')}</p><p className="text-[10px] text-content-muted">{valorClima(h.precipitacion, ' mm')}</p></div>)}
        </div>
      </details>
      <details className="group mb-4 min-w-0 rounded-xl border border-outline-subtle px-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden"><CalendarDays size={16} className="text-brand-main" aria-hidden="true" />Pronóstico de 7 días<ChevronDown size={16} className="ml-auto shrink-0 text-content-muted transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
        <ul className="divide-y divide-outline-subtle pb-2">{clima.dias.map(d => <li key={d.tiempo} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3"><div><p className="text-xs font-semibold capitalize">{fechaClima(d.tiempo, clima.zona_horaria)}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-content-muted"><CloudRain size={12} className="text-sky-600" aria-hidden="true" />{valorClima(d.probabilidad_lluvia, '% lluvia')} · {valorClima(d.precipitacion, ' mm')}</p></div><p className="text-xs tabular-nums"><span className="text-content-muted">{valorClima(d.minima, '°')}</span><span className="mx-2 text-outline-strong">/</span><strong>{valorClima(d.maxima, ' °C')}</strong></p></li>)}</ul>
      </details>
      <p className="mb-4 text-[10px] leading-relaxed text-content-muted">Estos avisos alimentan las reglas de riego junto con la humedad del suelo y la especie.</p>
    </>}
    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-outline-subtle pt-4 text-[10px] text-content-muted"><a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="hover:text-brand-main hover:underline">Datos meteorológicos: Open-Meteo</a><button type="button" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-semibold transition-colors hover:bg-surface-hover hover:text-brand-main disabled:opacity-50" onClick={() => load(true)}><RefreshCw size={12} className={busy ? 'animate-spin' : ''} aria-hidden="true" />Actualizar</button></div>
  </section>;
}
