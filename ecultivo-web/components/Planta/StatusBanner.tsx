import React from 'react';
import { CheckCircle, AlertTriangle, Clock, Brain } from 'lucide-react';

interface StatusBannerProps {
  status: string;
  confianza?: number | null;
  horasParaEstres?: number | null;
  clusterId?: number | null;
}

const clusterLabels: Record<number, { label: string; emoji: string }> = {
  0: { label: 'Desviación Nutrientes', emoji: '🧪' },
  1: { label: 'Crecimiento Óptimo', emoji: '🌱' },
  2: { label: 'Entorno Estable', emoji: '🏡' },
};

export const StatusBanner = ({ status, confianza, horasParaEstres, clusterId }: StatusBannerProps) => {
  const isHealthy = status === 'Saludable';

  const bgIconClass = isHealthy
    ? 'bg-(--color-primary-green-100)'
    : 'bg-(--color-red-100)';

  const colorClass = isHealthy
    ? 'text-(--color-primary-green-600)'
    : 'text-(--color-red-600)';

  const confianzaPct = confianza != null ? Math.round(confianza * 100) : null;

  return (
    <div className="flex flex-col gap-3">
      {/* Fila principal: ícono + estado + confianza */}
      <div className="flex items-center">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3 shrink-0 ${bgIconClass}`}>
          {isHealthy ? (
            <CheckCircle size={20} className={colorClass} />
          ) : (
            <AlertTriangle size={20} className={colorClass} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs text-(--color-gray-400) font-medium">Estado</p>
          <p className={`text-sm font-semibold ${colorClass}`}>{status}</p>
        </div>

        {/* Badge de confianza */}
        {confianzaPct != null && (
          <div className="flex items-center gap-2 shrink-0 ml-2">
            <div className="w-16 h-1.5 bg-(--color-gray-200) rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  confianzaPct >= 70 ? 'bg-(--color-primary-green-500)' :
                  confianzaPct >= 40 ? 'bg-yellow-400' : 'bg-red-400'
                }`}
                style={{ width: `${confianzaPct}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-(--color-gray-500) tabular-nums">
              {confianzaPct}%
            </span>
          </div>
        )}
      </div>

      {/* Fila de horas para estrés */}
      {horasParaEstres != null && (
        <div className="flex items-center gap-2 ml-[52px]">
          <Clock size={14} className="text-(--color-gray-400) shrink-0" />
          <span className="text-xs text-(--color-gray-500)">
            {horasParaEstres > 0 ? (
              <>Estrés estimado en <span className="font-bold text-(--color-gray-600)">{horasParaEstres.toFixed(1)}h</span></>
            ) : (
              <span className="font-bold text-(--color-red-500)">En condiciones críticas</span>
            )}
          </span>
        </div>
      )}

      {/* Badge de cluster */}
      {clusterId != null && clusterId >= 0 && clusterLabels[clusterId] && (
        <div className="flex items-center gap-2 ml-[52px]">
          <Brain size={14} className="text-(--color-gray-400) shrink-0" />
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-(--color-gray-100) text-(--color-gray-600)">
            <span>{clusterLabels[clusterId].emoji}</span>
            {clusterLabels[clusterId].label}
          </span>
        </div>
      )}

      {/* Cluster: lectura anómala */}
      {clusterId === -1 && (
        <div className="flex items-center gap-2 ml-[52px]">
          <Brain size={14} className="text-(--color-gray-400) shrink-0" />
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-600">
            ⚠️ Lectura Anómala
          </span>
        </div>
      )}
    </div>
  );
};
