'use client';
import { MapPin, Search, LocateFixed, Check, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { climaRequest, type Ubicacion, type ConfiguracionClima } from '@/lib/clima';

export default function UbicacionCultivo({ value, onChange, nombrePlanta = '' }: { nombrePlanta?: string; value: ConfiguracionClima; onChange: (value: ConfiguracionClima) => void }) {
  const [guardadas, setGuardadas] = useState<Ubicacion[]>([]);
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState<Ubicacion[]>([]);
  const [candidate, setCandidate] = useState<Ubicacion | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = 'mt-2 w-full min-w-0 rounded-xl border border-outline-subtle bg-surface px-3.5 py-3 text-sm font-normal text-content-main outline-none transition focus:border-brand-main focus:ring-2 focus:ring-brand-main/15 disabled:opacity-50';
  const button = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-main disabled:opacity-40';
  useEffect(() => { let active = true;
    climaRequest<Ubicacion[]>('/ubicaciones').then(v => { if (active) setGuardadas(v); }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, []);
  async function buscar() {
    setBusy(true); setError(''); setResultados([]);
    try { const rows = await climaRequest<Ubicacion[]>(`/ubicaciones/buscar?nombre=${encodeURIComponent(query.trim())}`);
      setResultados(rows); if (!rows.length) setError('No encontramos esa localidad. Prueba un nombre cercano.');
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo buscar'); } finally { setBusy(false); }
  }
  async function guardar() {
    if (!candidate) return;
    setBusy(true); setError('');
    try { const location = await climaRequest<Ubicacion>('/ubicaciones', 'POST', candidate);
      setGuardadas(prev => [...prev, location]); onChange({ ...value, ubicacion_id: location.id! }); setCandidate(null); setResultados([]);
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar'); } finally { setBusy(false); }
  }
  function geolocalizar() {
    if (!navigator.geolocation) { setError('Este navegador no permite obtener la ubicación. Busca una localidad.'); return; }
    setBusy(true); setError('');
    navigator.geolocation.getCurrentPosition(p => {
      setCandidate({ nombre: nombrePlanta.trim().slice(0, 120) || 'Mi cultivo', latitud: p.coords.latitude, longitud: p.coords.longitude, zona_horaria: 'auto' }); setBusy(false);
    }, () => { setError('No se obtuvo la ubicación. Puedes buscar una localidad.'); setBusy(false); }, { timeout: 10000, maximumAge: 0 });
  }
  return <fieldset className="min-w-0 space-y-5 rounded-2xl border border-outline-subtle bg-bg-main/50 p-4 sm:p-5" disabled={busy}>
    <legend className="px-2 text-sm font-semibold text-content-main">Ubicación del cultivo <span className="ml-1 text-xs font-normal text-content-muted">Opcional</span></legend>
    <p className="text-sm leading-relaxed text-content-muted">Elige dónde está la planta para consultar su clima exterior. Puedes añadirlo después.</p>
    <label className="block text-sm font-medium text-content-main">Lugar guardado
      <select className={input} value={value.ubicacion_id ?? ''} onChange={e => onChange({ ...value, ubicacion_id: e.target.value || null })}>
        <option value="">Sin ubicación</option>
        {guardadas.map(l => <option key={l.id} value={l.id}>{l.nombre}</option>)}
      </select>
    </label>
    <label className="block text-sm font-medium text-content-main">Buscar localidad<input className={input} value={query} maxLength={100} onChange={e => { setQuery(e.target.value); setResultados([]); }} placeholder="Ej. Puebla" /></label>
    <div className="flex flex-wrap gap-3 text-sm">
      <button type="button" className={`${button} bg-brand-main text-white hover:bg-brand-main/90`} disabled={query.trim().length < 2} onClick={buscar}><Search size={16} aria-hidden="true" />Buscar localidad</button>
      <button type="button" className={`${button} border border-outline-subtle bg-surface text-brand-main hover:bg-surface-hover`} onClick={geolocalizar}><LocateFixed size={16} aria-hidden="true" />Usar mi ubicación</button>
    </div>
    {resultados.map((l, i) => <button type="button" key={i} className="flex w-full items-center gap-2 rounded-xl border border-outline-subtle bg-surface p-3 text-left text-sm transition hover:border-brand-main hover:bg-brand-main/5" onClick={() => { setCandidate({ ...l, nombre: nombrePlanta.trim().slice(0, 120) || l.nombre }); setResultados([]); }}><MapPin size={16} className="shrink-0 text-brand-main" aria-hidden="true" />{l.nombre}</button>)}
    {candidate && <div className="space-y-4 rounded-2xl border border-brand-main/20 bg-brand-main/5 p-4 text-content-main">
      <label className="block text-sm font-medium text-content-main">Nombre del lugar<input className={input} maxLength={120} value={candidate.nombre} onChange={e => setCandidate({ ...candidate, nombre: e.target.value })} /></label>
      <p className="text-xs">Coordenadas: {candidate.latitud.toFixed(5)}, {candidate.longitud.toFixed(5)}. La búsqueda usa el centro de la localidad.</p>
      <button type="button" className={`${button} bg-brand-main text-white hover:bg-brand-main/90`} disabled={!candidate.nombre.trim()} onClick={guardar}><Check size={16} aria-hidden="true" />Guardar y seleccionar lugar</button>
      <button type="button" className={`${button} ml-1 text-content-muted hover:bg-surface-hover`} onClick={() => setCandidate(null)}>Cancelar</button>
    </div>}
    {value.ubicacion_id && <>
      <label className="block text-sm font-medium text-content-main">Tipo de espacio<select className={input} value={value.tipo_espacio} onChange={e => onChange({ ...value, tipo_espacio: e.target.value as ConfiguracionClima['tipo_espacio'], recibe_lluvia: false })}>
        <option value="exterior">Exterior</option><option value="interior">Interior</option><option value="invernadero">Invernadero</option>
      </select></label>
      {value.tipo_espacio === 'exterior' && <label className="flex items-center gap-3 rounded-xl border border-outline-subtle bg-surface p-3 text-sm"><input type="checkbox" className="size-4 accent-green-700" checked={value.recibe_lluvia} onChange={e => onChange({ ...value, recibe_lluvia: e.target.checked })} />Recibe lluvia directamente</label>}
    </>}
    {busy && <p role="status" className="flex items-center gap-2 text-sm text-brand-main"><Loader2 size={16} className="animate-spin" aria-hidden="true" />Procesando ubicación…</p>}
    {candidate && <p className="text-xs">Guarda y selecciona este lugar para asociarlo a la planta.</p>}
    {error && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
  </fieldset>;
}
