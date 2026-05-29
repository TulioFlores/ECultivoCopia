'use client';

import { useEffect, useMemo, useState } from 'react';
import { Clock, Send } from 'lucide-react';
import { csrfFetch } from '@/lib/csrf';

interface Dispositivo {
  id: string | number;
  alias: string;
  mac_address: string;
}

const PRESETS = [
  { label: '15 s', value: 15 },
  { label: '1 min', value: 60 },
  { label: '15 min', value: 900 },
];

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Ocurrio un error inesperado';

export default function DeviceIntervalControl() {
  const [devices, setDevices] = useState<Dispositivo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(900);
  const [customSeconds, setCustomSeconds] = useState('');
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const response = await fetch('/api/dispositivos', {
          method: 'GET',
          credentials: 'include',
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.mensaje || 'No se pudieron cargar los dispositivos');
        }

        const fetchedDevices = result.datos || [];
        setDevices(fetchedDevices);
        setSelectedDevice(fetchedDevices[0]?.id ? String(fetchedDevices[0].id) : '');
      } catch (error: unknown) {
        setMessage({ type: 'error', text: getErrorMessage(error) });
      } finally {
        setLoadingDevices(false);
      }
    };

    fetchDevices();
  }, []);

  const intervalSeconds = useMemo(() => {
    const customValue = Number(customSeconds);
    return customSeconds ? customValue : selectedPreset;
  }, [customSeconds, selectedPreset]);

  const selectedTopic = useMemo(() => {
    if (selectedDevice === 'todos') return 'cultivo/config/<cada dispositivo>';
    const device = devices.find((item) => String(item.id) === selectedDevice);
    return device ? `cultivo/config/${device.mac_address}` : 'cultivo/config/<MAC>';
  }, [devices, selectedDevice]);

  const handlePresetClick = (seconds: number) => {
    setSelectedPreset(seconds);
    setCustomSeconds('');
    setMessage(null);
  };

  const handleSend = async () => {
    if (!selectedDevice) {
      setMessage({ type: 'error', text: 'Selecciona un dispositivo' });
      return;
    }

    if (!Number.isFinite(intervalSeconds) || intervalSeconds < 5 || intervalSeconds > 86400) {
      setMessage({ type: 'error', text: 'El intervalo debe estar entre 5 segundos y 24 horas' });
      return;
    }

    setSending(true);
    setMessage(null);

    try {
      const response = await csrfFetch('/api/dispositivos/intervalo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          dispositivo_id: selectedDevice,
          intervalo_ms: Math.round(intervalSeconds * 1000),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.mensaje || 'No se pudo enviar el intervalo');
      }

      setMessage({
        type: 'success',
        text: `Intervalo enviado: ${intervalSeconds} segundos`,
      });
    } catch (error: unknown) {
      setMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-content-main mb-1">Intervalo del ESP32</h2>
        <p className="text-sm text-content-muted">Ajusta cada cuanto publica datos el dispositivo</p>
      </div>

      <div className="bg-surface border border-outline-subtle rounded-lg p-6 space-y-5">
        {message && (
          <div className={`p-3 rounded-md text-sm ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message.text}
          </div>
        )}

        <div>
          <label className="label-form mb-2 block">Dispositivo</label>
          <select
            value={selectedDevice}
            onChange={(event) => setSelectedDevice(event.target.value)}
            className="input-field w-full"
            disabled={loadingDevices || sending}
          >
            {loadingDevices ? (
              <option value="">Cargando dispositivos...</option>
            ) : devices.length === 0 ? (
              <option value="">Sin dispositivos activos</option>
            ) : (
              <>
                {devices.map((device) => (
                  <option key={device.id} value={String(device.id)}>
                    {device.alias} - {device.mac_address}
                  </option>
                ))}
                <option value="todos">Todos mis dispositivos</option>
              </>
            )}
          </select>
        </div>

        <div>
          <label className="label-form mb-2 block">Intervalo rapido</label>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((preset) => {
              const active = !customSeconds && selectedPreset === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => handlePresetClick(preset.value)}
                  className={`h-10 rounded-md border text-sm font-medium transition-colors ${
                    active
                      ? 'border-brand-main bg-brand-main text-white'
                      : 'border-outline-subtle text-content-main hover:bg-bg-main'
                  }`}
                  disabled={sending}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 md:items-end">
          <div>
            <label className="label-form mb-2 block">Personalizado en segundos</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
              <input
                type="number"
                min={5}
                max={86400}
                value={customSeconds}
                onChange={(event) => {
                  setCustomSeconds(event.target.value);
                  setMessage(null);
                }}
                placeholder="Ej. 30"
                className="input-field w-full pl-10"
                disabled={sending}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSend}
            className="h-11 px-5 bg-brand-main text-white rounded-md text-sm font-medium hover:bg-brand-dark transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            disabled={sending || loadingDevices || devices.length === 0}
          >
            <Send className="w-4 h-4" />
            {sending ? 'Enviando...' : 'Enviar'}
          </button>
        </div>

        <div className="rounded-md bg-bg-main border border-outline-subtle px-3 py-2">
          <p className="text-xs text-content-muted break-all">{selectedTopic}</p>
        </div>
      </div>
    </div>
  );
}
