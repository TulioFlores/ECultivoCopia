"use client";

import React, { useState } from 'react';
import { Droplet, Power, PowerOff, Loader2 } from 'lucide-react';

interface IrrigationPanelProps {
  macAddress: string;
}

export const IrrigationPanel = ({ macAddress }: IrrigationPanelProps) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleControl = async (accion: 'ENCENDER_RIEGO' | 'APAGAR_RIEGO') => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/dispositivos/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mac_address: macAddress, accion }),
      });

      if (!response.ok) {
        throw new Error('Error al controlar la bomba');
      }
      
      console.log(`Comando ${accion} enviado con éxito`);
    } catch (error) {
      console.error('Error:', error);
      alert('No se pudo enviar el comando a la bomba');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-surface rounded-3xl p-6 shadow-sm border border-outline-subtle mt-4 transition-colors">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-brand-main/10 rounded-xl flex items-center justify-center mr-3">
          <Droplet size={22} className="text-brand-main" />
        </div>
        <h3 className="text-content-main font-bold text-lg">Control de Riego</h3>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => handleControl('ENCENDER_RIEGO')}
          disabled={isProcessing}
          className="flex flex-col items-center justify-center gap-2 bg-success-main/10 hover:bg-success-main/20 text-success-main p-4 rounded-2xl transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
        >
          {isProcessing ? <Loader2 size={24} className="animate-spin" /> : <Power size={24} />}
          <span className="font-bold text-sm">Encender</span>
        </button>

        <button 
          onClick={() => handleControl('APAGAR_RIEGO')}
          disabled={isProcessing}
          className="flex flex-col items-center justify-center gap-2 bg-error-main/10 hover:bg-error-main/20 text-error-main p-4 rounded-2xl transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
        >
          {isProcessing ? <Loader2 size={24} className="animate-spin" /> : <PowerOff size={24} />}
          <span className="font-bold text-sm">Apagar</span>
        </button>
      </div>
      
      <p className="text-[10px] text-content-muted mt-4 text-center italic">
        * El comando se envía vía MQTT al dispositivo {macAddress}
      </p>
    </div>
  );
};