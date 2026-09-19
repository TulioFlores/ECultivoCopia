import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Linking, Pressable } from 'react-native';
import Button from '@/components/ui/Button';
import { climaRequest, configuracionInicial, fechaClima, valorClima, type ClimaCultivo } from '@/lib/clima';
import UbicacionCultivo from './UbicacionCultivo';

export default function ClimaCard({ dispositivoId }: { dispositivoId: string }) {
  const [data, setData] = useState<ClimaCultivo | null>(null);
  const [config, setConfig] = useState(configuracionInicial);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const load = useCallback(async (forceRefresh = false) => {
    setBusy(true); setError('');
    try { setData(await climaRequest<ClimaCultivo>(`/dispositivos/${dispositivoId}/clima${forceRefresh ? '?refresh=true' : ''}`)); }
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
  return <View className="rounded-2xl border border-outline-subtle p-5 gap-3 bg-white">
    <Text className="text-lg font-bold text-content-main">Clima del cultivo</Text>
    <Button title={editing ? 'Cerrar edición' : data?.ubicacion ? 'Editar ubicación' : 'Añadir ubicación'} variant="outline" disabled={busy} onPress={() => { setConfig(data?.configuracion ?? configuracionInicial); setEditing(!editing); }} />
    {busy && <Text className="text-content-muted">Cargando…</Text>}
    {!!error && <Text accessibilityRole="alert" className="text-amber-700 text-sm">{error}</Text>}
    {editing && <><UbicacionCultivo value={config} onChange={setConfig} /><Button title="Guardar cambios en la planta" disabled={busy} onPress={save} /></>}
    {data && !data.ubicacion && <Text className="text-sm text-content-muted">Añade una ubicación para consultar el pronóstico.</Text>}
    {data?.ubicacion && <Text className="text-sm text-content-main">{data.ubicacion.nombre} · {data.configuracion.tipo_espacio}{data.configuracion.recibe_lluvia ? ' · Recibe lluvia' : ' · Sin lluvia directa'}</Text>}
    {!!data?.error_clima && <Text className="text-sm text-amber-700">{data.error_clima}</Text>}
    {clima && <>
      <Text className="text-xs text-content-muted">Clima exterior estimado · {clima.zona_horaria}</Text>
      <Text className="text-3xl font-bold text-content-main">{valorClima(clima.actual.temperatura, ' °C')}</Text>
      <Text className="text-sm text-content-main">Humedad ambiental: {valorClima(clima.actual.humedad, '%')} · Viento: {valorClima(clima.actual.viento, ' km/h')}</Text>
      <View><Text className="text-xs text-content-muted">Dato meteorológico: {fechaClima(clima.dato_actualizado_en, clima.zona_horaria)} {fechaClima(clima.dato_actualizado_en, clima.zona_horaria, true)}</Text><Text className="text-xs text-content-muted">Consultado por ECultivo: {fechaClima(clima.actualizado_en, clima.zona_horaria)} {fechaClima(clima.actualizado_en, clima.zona_horaria, true)}{clima.desactualizado ? ' · Desactualizado' : ''}</Text></View>
      {data.avisos.map(a => <Text key={a} className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{a}</Text>)}
      <Button title={expanded ? 'Ocultar pronóstico' : 'Ver 24 horas y 7 días'} variant="outline" onPress={() => setExpanded(!expanded)} />
      {expanded && <><Text className="font-semibold text-content-main">Próximas 24 horas</Text>
        <ScrollView horizontal><View className="flex-row gap-3">{clima.horas.map(h => <View key={h.tiempo} className="min-w-24 rounded-lg border border-outline-subtle p-2"><Text className="text-content-main">{fechaClima(h.tiempo, clima.zona_horaria, true)}</Text><Text className="font-bold text-content-main">{valorClima(h.temperatura, ' °C')}</Text><Text className="text-content-muted text-xs">{valorClima(h.probabilidad_lluvia, '% lluvia')}</Text><Text className="text-content-muted text-xs">{valorClima(h.precipitacion, ' mm')}</Text></View>)}</View></ScrollView>
        <Text className="font-semibold text-content-main">Pronóstico de 7 días</Text>
        {clima.dias.map(d => <View key={d.tiempo} className="border-b border-outline-subtle pb-2"><Text className="font-semibold text-content-main">{fechaClima(d.tiempo, clima.zona_horaria)}</Text><Text className="text-content-muted text-xs">{valorClima(d.minima, ' °C')} / {valorClima(d.maxima, ' °C')} · {valorClima(d.probabilidad_lluvia, '% lluvia')} · {valorClima(d.precipitacion, ' mm')}</Text></View>)}</>}
      <Text className="text-xs text-content-muted">Estos avisos alimentan las reglas de riego junto con la humedad del suelo y la especie.</Text>
    </>}
    <Pressable accessibilityRole="link" onPress={() => Linking.openURL('https://open-meteo.com/')}><Text className="text-brand-strong underline text-xs">Datos meteorológicos: Open-Meteo</Text></Pressable>
    <Button title="Actualizar" variant="outline" disabled={busy} onPress={() => load(true)} />
  </View>;
}
