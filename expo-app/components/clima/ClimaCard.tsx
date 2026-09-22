import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Linking, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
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
  return <View className="rounded-3xl border border-outline-subtle overflow-hidden bg-white">
    <View className="p-5 gap-4" style={{ backgroundColor: '#193D2C' }}>
      <View className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: '#315441' }}><Feather name="cloud" size={21} color="#FBBF24" /></View>
        <View className="flex-1"><Text className="text-white text-lg font-bold">Clima del cultivo</Text><Text className="text-xs mt-1" style={{ color: '#C0D3C5' }}>Clima exterior estimado</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel={editing ? 'Cerrar edición de ubicación' : 'Configurar ubicación'} accessibilityState={{ expanded: editing, disabled: busy }} disabled={busy} onPress={() => { setConfig(data?.configuracion ?? configuracionInicial); setEditing(!editing); }} className="w-11 h-11 rounded-full items-center justify-center" style={{ backgroundColor: '#315441', opacity: busy ? 0.5 : 1 }}><Feather name={editing ? 'x' : 'map-pin'} size={19} color="#FFFFFF" /></Pressable>
      </View>
      <Text className="text-sm" style={{ color: '#DFEADF' }}>{data?.ubicacion?.nombre ?? 'Añade la ubicación de tu planta'}</Text>
      {clima && <View className="flex-row items-center justify-between gap-3">
        <Text className="font-bold text-white" style={{ fontSize: 44, letterSpacing: -1 }}>{valorClima(clima.actual.temperatura, '°C')}</Text>
        <View className="rounded-full px-3 py-2" style={{ backgroundColor: clima.desactualizado ? '#FEF3C7' : '#315441' }}><Text className="text-xs font-semibold" style={{ color: clima.desactualizado ? '#92400E' : '#DFEADF' }}>{clima.desactualizado ? 'Dato anterior' : 'Última lectura'}</Text></View>
      </View>}
    </View>
    <View className="p-5 gap-4">
    {busy && <Text className="text-content-muted">Cargando…</Text>}
    {!!error && <Text accessibilityRole="alert" className="text-amber-700 text-sm">{error}</Text>}
    {editing && <><UbicacionCultivo value={config} onChange={setConfig} /><Button title="Guardar cambios en la planta" disabled={busy} onPress={save} /></>}
    {data && !data.ubicacion && <Text className="text-sm text-content-muted">Añade una ubicación para consultar el pronóstico.</Text>}
    {data?.ubicacion && <View className="flex-row flex-wrap gap-2">{[data.configuracion.tipo_espacio, data.configuracion.recibe_lluvia ? 'Recibe lluvia' : 'Sin lluvia directa'].map(label => <View key={label} className="rounded-full px-3 py-1.5" style={{ backgroundColor: '#EFF5EF' }}><Text className="text-xs capitalize" style={{ color: '#315441' }}>{label}</Text></View>)}</View>}
    {!!data?.error_clima && <Text className="text-sm text-amber-700">{data.error_clima}</Text>}
    {clima && <>
      <View className="flex-row flex-wrap gap-2">
        {([
          { icon: 'droplet', label: 'Humedad', value: valorClima(clima.actual.humedad, '%') },
          { icon: 'wind', label: 'Viento', value: valorClima(clima.actual.viento, ' km/h') },
          { icon: 'cloud-rain', label: 'Precipitación', value: valorClima(clima.actual.precipitacion, ' mm') },
        ] as const).map(metric => <View key={metric.label} className="flex-1 rounded-2xl p-3 gap-2" style={{ backgroundColor: '#F4F7F3', minWidth: 85 }}><Feather name={metric.icon} size={18} color="#39734B" /><Text className="text-xs text-content-muted">{metric.label}</Text><Text className="text-sm font-bold text-content-main">{metric.value}</Text></View>)}
      </View>
      <View><Text className="text-xs text-content-muted">Dato meteorológico: {fechaClima(clima.dato_actualizado_en, clima.zona_horaria)} {fechaClima(clima.dato_actualizado_en, clima.zona_horaria, true)}</Text><Text className="text-xs text-content-muted">Consultado por ECultivo: {fechaClima(clima.actualizado_en, clima.zona_horaria)} {fechaClima(clima.actualizado_en, clima.zona_horaria, true)}{clima.desactualizado ? ' · Desactualizado' : ''}</Text></View>
      {data.avisos.map(a => <Text key={a} className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{a}</Text>)}
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} className="flex-row items-center justify-between rounded-2xl px-4 py-4" style={{ backgroundColor: '#EFF5EF' }}><View><Text className="font-semibold" style={{ color: '#193D2C' }}>Pronóstico del cultivo</Text><Text className="text-xs text-content-muted mt-1">Próximas 24 horas y 7 días</Text></View><Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color="#193D2C" /></Pressable>
      {expanded && <><Text className="font-semibold text-content-main">Próximas 24 horas</Text>
        <ScrollView horizontal><View className="flex-row gap-3">{clima.horas.map(h => <View key={h.tiempo} className="min-w-24 rounded-lg border border-outline-subtle p-2"><Text className="text-content-main">{fechaClima(h.tiempo, clima.zona_horaria, true)}</Text><Text className="font-bold text-content-main">{valorClima(h.temperatura, ' °C')}</Text><Text className="text-content-muted text-xs">{valorClima(h.probabilidad_lluvia, '% lluvia')}</Text><Text className="text-content-muted text-xs">{valorClima(h.precipitacion, ' mm')}</Text></View>)}</View></ScrollView>
        <Text className="font-semibold text-content-main">Pronóstico de 7 días</Text>
        {clima.dias.map(d => <View key={d.tiempo} className="border-b border-outline-subtle pb-2"><Text className="font-semibold text-content-main">{fechaClima(d.tiempo, clima.zona_horaria)}</Text><Text className="text-content-muted text-xs">{valorClima(d.minima, ' °C')} / {valorClima(d.maxima, ' °C')} · {valorClima(d.probabilidad_lluvia, '% lluvia')} · {valorClima(d.precipitacion, ' mm')}</Text></View>)}</>}
      <Text className="text-xs text-content-muted">Estos avisos alimentan las reglas de riego junto con la humedad del suelo y la especie.</Text>
    </>}
    <Pressable accessibilityRole="link" onPress={() => Linking.openURL('https://open-meteo.com/')}><Text className="text-brand-strong underline text-xs">Datos meteorológicos: Open-Meteo</Text></Pressable>
    <Pressable accessibilityRole="button" disabled={busy} onPress={() => load(true)} className="flex-row items-center justify-center gap-2 py-3"><Feather name="refresh-cw" size={16} color="#315441" /><Text className="text-sm font-semibold" style={{ color: '#315441' }}>{busy ? 'Actualizando…' : 'Actualizar clima'}</Text></Pressable>
    </View>
  </View>;
}
