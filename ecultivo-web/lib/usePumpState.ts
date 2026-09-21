import { useEffect, useRef, useState } from 'react';


type Estado = Record<string, { encendida: boolean | null; dosificando: boolean }>;
export function usePumpState(deviceId: string) {
  const [states, setStates] = useState<Record<string, boolean>>({});
  const [dosing, setDosing] = useState<Record<string, boolean>>({});
  const [available, setAvailable] = useState(false);
  const refresh = useRef<() => void>(() => {});
  const revision = useRef(0);
  useEffect(() => {
    let active = true;
    let pending = false;
    setStates({}); setDosing({}); setAvailable(false);
    const load = async () => {
      if (pending) return;
      pending = true;
      const version = revision.current;
      try {
        const response = await fetch(`/api/dispositivos/${deviceId}/control`, { credentials: 'include', cache: 'no-store' });
        if (!response.ok) throw new Error('Estado no disponible');
        const data: Estado = (await response.json()).datos;
        if (!active || version !== revision.current) return;
        const on: Record<string, boolean> = {};
        const busy: Record<string, boolean> = {};
        for (const [key, value] of Object.entries(data)) {
          if (value.encendida !== null) on[key] = value.encendida;
          busy[key] = value.dosificando;
        }
        setStates(on); setDosing(busy); setAvailable(true);
      } catch { if (active) setAvailable(false); }
      finally { pending = false; }
    };
    refresh.current = () => { void load(); };
    void load();
    const timer = setInterval(() => void load(), 1000);
    return () => { active = false; clearInterval(timer); refresh.current = () => {}; };
  }, [deviceId]);
  const record = (action: string, pump?: string, duration?: number) => {
    revision.current++;
    const key = action === 'DOSIFICAR_RIEGO' ? 'B_NORMAL'
      : action === 'DOSIFICAR_FERTILIZANTE' ? pump! : action.replace(/_(ON|OFF)$/, '');
    const dose = action.startsWith('DOSIFICAR_');
    setStates(previous => ({ ...previous, [key]: dose || action.endsWith('_ON') }));
    setDosing(previous => ({ ...previous, [key]: dose }));
    refresh.current();
  };
  return { states, dosing, available, record };
}
