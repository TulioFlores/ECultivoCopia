"use client";

import React, { useState } from 'react';
import { Droplets, Beaker, Power, PowerOff, Loader2, type LucideIcon } from 'lucide-react';
import { csrfFetch } from '@/lib/csrf';

interface IrrigationPanelProps {
  dispositivoId: string;
}

type ControlResponse = {
  mensaje?: string;
};

type PumpControlProps = {
  label: string;
  onAction: string;
  offAction: string;
  icon: LucideIcon;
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
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const enviarOrden = async (accion: string) => {
    setLoadingAction(accion);
    try {
      const response = await csrfFetch(`/api/dispositivos/${dispositivoId}/control`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: accion
        })
      });

      const data = await readControlResponse(response);
      if (!response.ok) {
        throw new Error(data?.mensaje || 'Error al enviar comando');
      }

    } catch (error) {
      console.error("Error controlando bomba:", error);
      alert(error instanceof Error ? error.message : 'No se pudo establecer conexión con el servidor');
    } finally {
      setLoadingAction(null);
    }
  };

  const PumpControl = ({ label, onAction, offAction, icon: Icon }: PumpControlProps) => (
    <div className="bg-surface-hover p-4 rounded-xl border border-outline-subtle flex flex-col gap-3 transition-colors">
      <div className="flex items-center gap-2 text-content-main font-semibold text-sm">
        <Icon size={16} className="text-brand-main" />
        {label}
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => enviarOrden(onAction)}
          disabled={!!loadingAction}
          className="flex-1 bg-success-main/10 hover:bg-success-main/20 text-success-main py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {loadingAction === onAction ? <Loader2 size={14} className="animate-spin" /> : <Power size={14} />}
          ON
        </button>
        <button
          onClick={() => enviarOrden(offAction)}
          disabled={!!loadingAction}
          className="flex-1 bg-error-main/10 hover:bg-error-main/20 text-error-main py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {loadingAction === offAction ? <Loader2 size={14} className="animate-spin" /> : <PowerOff size={14} />}
          OFF
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-surface p-6 rounded-3xl shadow-sm border border-outline-subtle w-full transition-colors mt-6">
      <h3 className="text-lg font-bold text-content-main mb-6 flex items-center gap-2">
        <Droplets className="text-brand-main" />
        Panel de Control de Bombas
      </h3>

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
        </div>

        {/* Bombas Peristálticas */}
        <div>
          <h4 className="text-[10px] font-bold text-content-muted uppercase tracking-widest mb-3">Bombas Peristálticas (Nutrientes)</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PumpControl label="Bomba P1" onAction="B1_ON" offAction="B1_OFF" icon={Beaker} />
            <PumpControl label="Bomba P2" onAction="B2_ON" offAction="B2_OFF" icon={Beaker} />
            <PumpControl label="Bomba P3" onAction="B3_ON" offAction="B3_OFF" icon={Beaker} />
            <PumpControl label="Bomba P4" onAction="B4_ON" offAction="B4_OFF" icon={Beaker} />
          </div>
        </div>
      </div>

      <p className="text-[9px] text-content-muted mt-6 text-center italic">
        ID Registro: {dispositivoId}
      </p>
    </div>
  );
};

