import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { API_BASE } from '@/constants/api';
import { authHeaders } from '@/lib/api';
type Config = { riego_automatico: boolean; fertilizacion_automatica: boolean };
export default function AutomationControls({ dispositivoId }: { dispositivoId: string }) {
  const [config, setConfig] = useState<Config | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef(false);
  const version = useRef(0);
  const mounted = useRef(true);
  async function request(body?: object) {
    const method = body ? 'POST' : 'GET';
    const res = await fetch(`${API_BASE}/dispositivos/${dispositivoId}/automatizacion`, { method, headers: await authHeaders(method), ...(body ? { body: JSON.stringify(body) } : {}) });
    const data = await res.json(); if (!res.ok) throw new Error(data.mensaje || 'Error de conexión'); return data;
  }
  useEffect(() => {
    let active = true; mounted.current = true;
    async function load() {
      if (pending.current) return;
      const revision = version.current;
      try { const data = await request(); if (active && revision === version.current) setConfig(data.datos); }
      catch (e) { if (active && revision === version.current) { setConfig(null); setMessage(e instanceof Error ? e.message : 'Error de conexión'); } }
    }
    void load(); const timer = setInterval(load, 5000);
    return () => { active = false; mounted.current = false; clearInterval(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispositivoId]);
  async function toggle(key: keyof Config) {
    if (!config || pending.current) return;
    pending.current = true; version.current++; setBusy(true);
    try { const data = await request({ [key]: !config[key] }); if (mounted.current) { setConfig(data.datos); setMessage(data.mensaje); } }
    catch (e) { if (mounted.current) { setConfig(null); setMessage(e instanceof Error ? e.message : 'Error de conexión'); } }
    finally { pending.current = false; if (mounted.current) setBusy(false); }
  }
  return <View className="mb-5 gap-3 rounded-2xl bg-bg-main p-4">
    <Text className="font-bold text-content-main">Automático de demostración · solo agua</Text>
    {(['riego_automatico','fertilizacion_automatica'] as const).map(key => <Pressable key={key} accessibilityRole="button" disabled={!config || busy} onPress={() => void toggle(key)} className={`rounded-xl p-3 ${config?.[key] ? 'bg-red-700' : 'bg-green-700'}`}>
      <Text className="font-bold text-white text-center">{key === 'riego_automatico' ? (config?.[key] ? 'Desactivar riego · volver a manual' : 'Activar riego automático') : (config?.[key] ? 'Desactivar fertilización · volver a manual' : 'Activar fertilización automática')}</Text>
    </Pressable>)}
    <Text className="text-xs text-content-muted">Riego por humedad; N, P y K por separado. Solo agua. Pulsos de 2 s con pausas, hasta 5 minutos. Máximo 10 pulsos de riego y 3 por nutriente. Reglas de prueba, no valores óptimos para fresa.</Text>
    <Text className="text-xs text-content-muted">Al reiniciar el servidor se pierden los ajustes; restaura manualmente el intervalo si reinicias durante la prueba.</Text>
    <Text accessibilityRole="alert" className="text-sm text-content-main">{busy ? 'Aplicando cambio…' : message}</Text>
  </View>;
}
