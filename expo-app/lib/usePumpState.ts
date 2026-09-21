import { useEffect, useRef, useState } from 'react';

export function usePumpState(deviceId: string) {
  const [states, setStates] = useState<Record<string, boolean>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  useEffect(() => {
    setStates({});
    return () => { Object.values(timers.current).forEach(clearTimeout); timers.current = {}; };
  }, [deviceId]);
  const record = (action: string, pump?: string, duration?: number) => {
    const key = action === 'DOSIFICAR_RIEGO' ? 'B_NORMAL'
      : action === 'DOSIFICAR_FERTILIZANTE' ? pump! : action.replace(/_(ON|OFF)$/, '');
    const on = action.startsWith('DOSIFICAR_') || action.endsWith('_ON');
    clearTimeout(timers.current[key]);
    setStates(previous => ({ ...previous, [key]: on }));
    if (on && duration) timers.current[key] = setTimeout(() => {
      setStates(previous => ({ ...previous, [key]: false }));
    }, duration);
  };
  return { states, record };
}
