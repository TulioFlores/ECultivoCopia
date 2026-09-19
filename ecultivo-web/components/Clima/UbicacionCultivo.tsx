'use client';
import { useEffect, useState } from 'react';
import { climaRequest, type Ubicacion, type ConfiguracionClima } from '@/lib/clima';

export default function UbicacionCultivo({ value, onChange }: { value: ConfiguracionClima; onChange: (value: ConfiguracionClima) => void }) {
  const [guardadas, setGuardadas] = useState<Ubicacion[]>([]);
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState<Ubicacion[]>([]);
  const [candidate, setCandidate] = useState<Ubicacion | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = 'w-full rounded-lg border border-gray-300 bg-transparent p-2 text-sm';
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
      setCandidate({ nombre: 'Mi cultivo', latitud: p.coords.latitude, longitud: p.coords.longitude, zona_horaria: 'auto' }); setBusy(false);
    }, () => { setError('No se obtuvo la ubicación. Puedes buscar una localidad.'); setBusy(false); }, { timeout: 10000, maximumAge: 0 });
  }
  return <fieldset className="space-y-3 rounded-xl border border-gray-200 p-4" disabled={busy}>
    <legend className="px-1 font-semibold">Ubicación del cultivo (opcional)</legend>
    <p className="text-xs text-gray-500">Elige dónde está la planta para consultar su clima exterior. Puedes añadirlo después.</p>
    <label className="block text-sm">Lugar guardado
      <select className={input} value={value.ubicacion_id ?? ''} onChange={e => onChange({ ...value, ubicacion_id: e.target.value || null })}>
        <option value="">Sin ubicación</option>
        {guardadas.map(l => <option key={l.id} value={l.id}>{l.nombre}</option>)}
      </select>
    </label>
    <label className="block text-sm">Buscar localidad<input className={input} value={query} maxLength={100} onChange={e => { setQuery(e.target.value); setResultados([]); }} placeholder="Ej. Puebla" /></label>
    <div className="flex flex-wrap gap-3 text-sm">
      <button type="button" className="text-green-700 underline disabled:opacity-50" disabled={query.trim().length < 2} onClick={buscar}>Buscar localidad</button>
      <button type="button" className="text-green-700 underline" onClick={geolocalizar}>Usar mi ubicación</button>
    </div>
    {resultados.map((l, i) => <button type="button" key={i} className="block w-full rounded border p-2 text-left text-sm" onClick={() => { setCandidate(l); setResultados([]); }}>{l.nombre}</button>)}
    {candidate && <div className="space-y-2 rounded-lg bg-green-50 p-3 text-gray-800">
      <label className="block text-sm">Nombre del lugar<input className={input} maxLength={120} value={candidate.nombre} onChange={e => setCandidate({ ...candidate, nombre: e.target.value })} /></label>
      <p className="text-xs">Coordenadas: {candidate.latitud.toFixed(5)}, {candidate.longitud.toFixed(5)}. La búsqueda usa el centro de la localidad.</p>
      <button type="button" className="text-sm font-semibold underline" disabled={!candidate.nombre.trim()} onClick={guardar}>Guardar y seleccionar lugar</button>
      <button type="button" className="ml-3 text-sm underline" onClick={() => setCandidate(null)}>Cancelar</button>
    </div>}
    {value.ubicacion_id && <>
      <label className="block text-sm">Tipo de espacio<select className={input} value={value.tipo_espacio} onChange={e => onChange({ ...value, tipo_espacio: e.target.value as ConfiguracionClima['tipo_espacio'], recibe_lluvia: false })}>
        <option value="exterior">Exterior</option><option value="interior">Interior</option><option value="invernadero">Invernadero</option>
      </select></label>
      {value.tipo_espacio === 'exterior' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={value.recibe_lluvia} onChange={e => onChange({ ...value, recibe_lluvia: e.target.checked })} />Recibe lluvia directamente</label>}
    </>}
    {busy && <p role="status" className="text-sm">Procesando ubicación…</p>}
    {candidate && <p className="text-xs">Guarda y selecciona este lugar para asociarlo a la planta.</p>}
    {error && <p role="alert" className="text-sm text-amber-700">{error}</p>}
  </fieldset>;
}
