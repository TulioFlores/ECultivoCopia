"use client";

import React, { useState } from 'react';
import { Droplets, Beaker, Power, Loader2, Send, type LucideIcon } from 'lucide-react';
import { usePumpState } from '@/lib/usePumpState';
import { csrfFetch } from '@/lib/csrf';
import AutomationControls from './AutomationControls';

interface IrrigationPanelProps {
  dispositivoId: string;
}

type ControlResponse = {
  mensaje?: string;
  duracion_ms?: number;
};

type PumpControlProps = {
  label: string;
  onAction: string;
  offAction: string;
  icon: LucideIcon;
  allowDose?: boolean;
};

const readControlResponse = async (response: Response): Promise<ControlResponse | null> => {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text) as ControlResponse;
  } catch {
    return response.ok ? null : { mensaje: text };
  }
};

export const IrrigationPanel = ({ dispositivoId }: IrrigationPanelProps) => {
  const { states, dosing, available, record } = usePumpState(dispositivoId);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [automationRefresh, setAutomationRefresh] = useState(0);
  const [dosisMl, setDosisMl] = useState(25);
  const [dosisNutrientes, setDosisNutrientes] = useState<Record<string, number>>({ B1: 25, B2: 25, B3: 25, B4: 25 });

  const enviarOrden = async (accion: string, mililitros?: number, bomba?: string) => {
    setLoadingAction(accion);
    try {
      const response = await csrfFetch(`/api/dispositivos/${dispositivoId}/control`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion,
          ...(mililitros !== undefined ? { mililitros } : {}), ...(bomba ? { bomba } : {})
        })
      });

      const data = await readControlResponse(response);
      if (!response.ok) {
        throw new Error(data?.mensaje || 'Error al enviar comando');
      }
      record(accion, bomba, data?.duracion_ms);

    } catch (error) {
      console.error("Error controlando bomba:", error);
      alert(error instanceof Error ? error.message : 'No se pudo establecer conexión con el servidor');
    } finally {
      setLoadingAction(null);
      setAutomationRefresh(value => value + 1);
    }
  };

  const dosificarRiego = async () => {
    const dosis = Math.round(Number(dosisMl));

    if (!Number.isFinite(dosis) || dosis < 1 || dosis > 1000) {
      alert('Ingresa una dosis entre 1 y 1000 ml');
      return;
    }

    await enviarOrden('DOSIFICAR_RIEGO', dosis);
  };

  const dosificarNutriente = async (bomba: string) => {
    const dosis = Math.round(Number(dosisNutrientes[bomba]));
    if (!Number.isFinite(dosis) || dosis < 1 || dosis > 1000) { alert('Ingresa una dosis entre 1 y 1000 ml'); return; }
    await enviarOrden('DOSIFICAR_FERTILIZANTE', dosis, bomba);
  };

  const PumpControl = ({ label, onAction, offAction, icon: Icon, bomba, allowDose = true }: PumpControlProps & { bomba?: string }) => (
    <div className="bg-surface-hover p-4 rounded-xl border border-outline-subtle flex flex-col gap-3 transition-colors">
      <div className="flex items-center gap-2 text-content-main font-semibold text-sm">
        <Icon size={16} className="text-brand-main" />
        {label}
      </div>
      {bomba && allowDose ? <div className="flex gap-2 border-t border-outline-subtle pt-3"><input aria-label={`Mililitros ${label}`} type="number" min={1} max={1000} value={dosisNutrientes[bomba]} onChange={e => setDosisNutrientes(prev => ({ ...prev, [bomba]: Number(e.target.value) }))} className="h-9 min-w-0 flex-1 rounded-lg border border-outline-subtle bg-surface px-2 text-xs font-semibold" /><button onClick={() => dosificarNutriente(bomba)} disabled={!!loadingAction || !available || dosing[bomba] || states[bomba] === true} className="rounded-lg bg-brand-main px-3 text-[11px] font-bold text-white disabled:opacity-50">{loadingAction === 'DOSIFICAR_FERTILIZANTE' ? <Loader2 size={13} className="animate-spin" /> : 'Dosificar ml'}</button></div> : null}
      <button
        onClick={() => enviarOrden(states[bomba || 'B_NORMAL'] === false ? onAction : offAction)}
        disabled={!!loadingAction || (states[bomba || 'B_NORMAL'] === false && (!available || dosing[bomba || 'B_NORMAL']))}
        className={`w-full py-2 rounded-lg text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 ${states[bomba || 'B_NORMAL'] === false ? 'bg-green-700 hover:bg-green-800 focus-visible:outline-green-700' : 'bg-red-700 hover:bg-red-800 focus-visible:outline-red-700'}`}
      >
        {loadingAction === onAction || loadingAction === offAction ? <Loader2 size={14} className="animate-spin" /> : <Power size={14} />}
        {states[bomba || 'B_NORMAL'] === false ? 'Encender' : 'Apagar'}
      </button>
      <span className="text-xs text-content-muted">Estado estimado: {states[bomba || 'B_NORMAL'] === undefined ? 'desconocido' : states[bomba || 'B_NORMAL'] ? 'encendida' : 'apagada'}</span>
    </div>
  );

  return (
    <div className="bg-surface p-6 rounded-3xl shadow-sm border border-outline-subtle w-full transition-colors">
      <h3 className="text-lg font-bold text-content-main mb-6 flex items-center gap-2">
        <Droplets className="text-brand-main" />
        Panel de Control de Bombas
      </h3>

      {!available && <p role="status" className="mb-3 text-sm text-content-muted">Verificando estado de bombas. Apagar sigue disponible.</p>}
      <AutomationControls key={dispositivoId} dispositivoId={dispositivoId} refreshKey={automationRefresh} />
      <div className="space-y-6">
        {/* Bomba Principal */}
        <div>
          <h4 className="text-[10px] font-bold text-content-muted uppercase tracking-widest mb-3">Riego Principal</h4>
          <PumpControl
            label="Bomba de Riego"
            onAction="B_NORMAL_ON"
            offAction="B_NORMAL_OFF"
            icon={Droplets}
          />
          <div className="mt-3 bg-surface-hover p-4 rounded-xl border border-outline-subtle flex flex-col gap-3 transition-colors">
            <div className="flex items-center gap-2 text-content-main font-semibold text-sm">
              <Droplets size={16} className="text-brand-main" />
              Dosificar por ml
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <label className="flex-1">
                <span className="sr-only">Mililitros de riego</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  value={dosisMl}
                  onChange={(event) => setDosisMl(Number(event.target.value))}
                  className="w-full h-10 rounded-lg border border-outline-subtle bg-surface px-3 text-sm font-semibold text-content-main outline-none transition-colors focus:border-brand-main"
                />
              </label>
              <button
                onClick={dosificarRiego}
                disabled={!!loadingAction || !available || dosing.B_NORMAL || states.B_NORMAL === true}
                className="h-10 sm:w-36 bg-brand-main hover:bg-brand-main/90 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loadingAction === 'DOSIFICAR_RIEGO'
                  ? <Loader2 size={14} className="animate-spin" />
                  : <Send size={14} />}
                Dosificar ml
              </button>
            </div>
          </div>
        </div>

        {/* Bombas Peristálticas */}
        <div>
          <h4 className="text-[10px] font-bold text-content-muted uppercase tracking-widest mb-3">Bombas Peristálticas (Nutrientes)</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PumpControl label="B1 · Nitrógeno (N)" bomba="B1" onAction="B1_ON" offAction="B1_OFF" icon={Beaker} />
            <PumpControl label="B2 · Fósforo (P)" bomba="B2" onAction="B2_ON" offAction="B2_OFF" icon={Beaker} />
            <PumpControl label="B3 · Potasio (K)" bomba="B3" onAction="B3_ON" offAction="B3_OFF" icon={Beaker} />
            <PumpControl label="B4 · pH" bomba="B4" onAction="B4_ON" offAction="B4_OFF" icon={Beaker} />
          </div>
        </div>
      </div>

      <p className="text-[9px] text-content-muted mt-6 text-center italic">
        ID Registro: {dispositivoId}
      </p>
    </div>
  );
};
