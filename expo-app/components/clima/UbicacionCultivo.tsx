import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { climaRequest, type Ubicacion, type ConfiguracionClima } from '@/lib/clima';

export default function UbicacionCultivo({ value, onChange }: { value: ConfiguracionClima; onChange: (value: ConfiguracionClima) => void }) {
  const [guardadas, setGuardadas] = useState<Ubicacion[]>([]);
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState<Ubicacion[]>([]);
  const [candidate, setCandidate] = useState<Ubicacion | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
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
  return <View className="gap-3 border border-outline-subtle rounded-xl p-4 bg-white">
    <Text className="font-bold text-content-main">Ubicación del cultivo (opcional)</Text>
    <Text className="text-xs text-content-muted">Selecciona dónde está la planta para consultar el clima exterior. Puedes añadirlo después.</Text>
    <Pressable disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: !value.ubicacion_id }} onPress={() => onChange({ ...value, ubicacion_id: null })}><Text className="text-brand-strong py-2">{!value.ubicacion_id ? '●' : '○'} Sin ubicación</Text></Pressable>
    {guardadas.map(l => <Pressable key={l.id} disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: value.ubicacion_id === l.id }} onPress={() => onChange({ ...value, ubicacion_id: l.id! })} className="py-2"><Text className="text-content-main">{value.ubicacion_id === l.id ? '●' : '○'} {l.nombre}</Text></Pressable>)}
    <Input label="Buscar localidad" value={query} maxLength={100} editable={!busy} onChangeText={t => { setQuery(t); setResultados([]); }} placeholder="Ej. Puebla" />
    <Button title="Buscar localidad" variant="outline" disabled={busy || query.trim().length < 2} onPress={buscar} />
    {resultados.map((l, i) => <Pressable key={i} disabled={busy} className="rounded border border-outline-subtle p-3" onPress={() => { setCandidate(l); setResultados([]); }}><Text className="text-content-main">{l.nombre}</Text></Pressable>)}
    {candidate && <View className="gap-2 bg-green-50 rounded p-3">
      <Input label="Nombre del lugar" value={candidate.nombre} maxLength={120} editable={!busy} onChangeText={nombre => setCandidate({ ...candidate, nombre })} />
      <Text className="text-xs text-content-muted">Coordenadas: {candidate.latitud.toFixed(5)}, {candidate.longitud.toFixed(5)}. La búsqueda usa el centro de la localidad.</Text>
      <Button title="Guardar y seleccionar lugar" disabled={busy || !candidate.nombre.trim()} onPress={guardar} />
      <Button title="Cancelar" variant="outline" disabled={busy} onPress={() => setCandidate(null)} />
    </View>}
    {value.ubicacion_id && <>
      <Text className="text-sm font-semibold text-content-main">Tipo de espacio</Text>
      <View className="flex-row flex-wrap gap-2">{(['exterior', 'interior', 'invernadero'] as const).map(tipo => <Pressable key={tipo} disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: value.tipo_espacio === tipo }} className="rounded-lg border border-outline-subtle px-3 py-2" onPress={() => onChange({ ...value, tipo_espacio: tipo, recibe_lluvia: false })}><Text className="text-content-main">{value.tipo_espacio === tipo ? '● ' : ''}{tipo}</Text></Pressable>)}</View>
      {value.tipo_espacio === 'exterior' && <View className="flex-row items-center justify-between"><Text className="text-sm text-content-main">Recibe lluvia directamente</Text><Switch accessibilityLabel="Recibe lluvia directamente" disabled={busy} value={value.recibe_lluvia} onValueChange={v => onChange({ ...value, recibe_lluvia: v })} /></View>}
    </>}
    {busy && <Text className="text-content-muted">Procesando ubicación…</Text>}
    {candidate && <Text className="text-xs text-content-muted">Guarda y selecciona este lugar para asociarlo a la planta.</Text>}
    {!!error && <Text accessibilityRole="alert" className="text-amber-700 text-sm">{error}</Text>}
  </View>;
}
