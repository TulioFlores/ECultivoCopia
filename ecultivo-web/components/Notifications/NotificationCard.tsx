"use client";

import { AlertTriangle, CheckCircle, AlertCircle, Info, Droplet, Thermometer, Wind, Battery, Zap, Brain } from "lucide-react";

export type NotificationType = "riego" | "humedad" | "temperatura" | "dispositivo" | "sistema" | "advertencia" | "exito" | "ia";
export type NotificationSeverity = "critico" | "advertencia" | "exito" | "informacion" | "normal";

interface NotificationCardProps {
  id: string;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  onMarkAsRead: (id: string) => void;
}

export default function NotificationCard({
  id,
  type,
  severity,
  title,
  description,
  timestamp,
  isRead,
  onMarkAsRead,
}: NotificationCardProps) {
  // Mapeo de iconos e colores por tipo
  const typeConfig: Record<string, { Icon: typeof AlertTriangle; color: string; bgColor: string }> = {
    riego: {
      Icon: Droplet,
      color: "var(--color-primary-green-600)",
      bgColor: "var(--color-primary-green-50)",
    },
    ia: {
      Icon: Brain,
      color: "var(--color-brand-main)",
      bgColor: "var(--color-brand-muted)",
    },
    humedad: {
      Icon: Droplet,
      color: "var(--color-sensor-airhum-icon)",
      bgColor: "var(--color-sensor-airhum-bg)",
    },
    temperatura: {
      Icon: Thermometer,
      color: "var(--color-sensor-soiltemp-icon)",
      bgColor: "var(--color-sensor-soiltemp-bg)",
    },
    dispositivo: {
      Icon: Battery,
      color: "var(--color-sensor-gas-icon)",
      bgColor: "var(--color-sensor-gas-bg)",
    },
    sistema: {
      Icon: Zap,
      color: "var(--color-primary-green-600)",
      bgColor: "var(--color-primary-green-50)",
    },
    advertencia: {
      Icon: AlertTriangle,
      color: "var(--theme-warning)",
      bgColor: "var(--theme-warning-subtle)",
    },
    exito: {
      Icon: CheckCircle,
      color: "var(--color-primary-green-600)",
      bgColor: "var(--color-primary-green-50)",
    },
  };

  // Mapeo de severidad (badges pequeños)
  const severityConfig: Record<string, { icon: typeof AlertTriangle; color: string }> = {
    critico: {
      icon: AlertTriangle,
      color: "var(--color-red-600)",
    },
    advertencia: {
      icon: AlertCircle,
      color: "var(--theme-warning)",
    },
    exito: {
      icon: CheckCircle,
      color: "var(--color-primary-green-600)",
    },
    normal: {
      icon: CheckCircle,
      color: "var(--color-primary-green-600)",
    },
    informacion: {
      icon: Info,
      color: "var(--color-sensor-rain-icon)",
    },
  };

  // Fallbacks de seguridad para evitar "Cannot read properties of undefined"
  const typeData = typeConfig[type] || typeConfig.sistema;
  const severityData = severityConfig[severity] || severityConfig.informacion;
  const TypeIcon = typeData.Icon;
  const SeverityIcon = severityData.icon;

  return (
    <div
      className="rounded-lg p-4 transition-all"
      onClick={() => !isRead && onMarkAsRead(id)}
      role="article"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: isRead ? "var(--color-outline-subtle)" : "var(--color-primary-green-200)",
        borderWidth: "1px",
        boxShadow: isRead ? "none" : "0 0 12px rgba(68, 169, 68, 0.15)",
        opacity: isRead ? 0.7 : 1,
      }}
    >
      <div className="flex items-start gap-4">
        {/* Icono del tipo sin fondo */}
        <div
          className="flex-shrink-0 mt-0"
          style={{
            color: typeData.color,
          }}
        >
          <TypeIcon size={24} />
        </div>

        {/* Contenido principal */}
        <div className="flex-grow min-w-0">
          {/* Header con tipo y tiempo */}
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: typeData.color,
                color: "#ffffff",
                fontSize: "10px",
              }}
            >
              {type}
            </span>
            <span className="text-xs" style={{ color: "var(--color-content-muted)" }}>
              {timestamp}
            </span>
          </div>

          {/* Título */}
          <h3 className="font-semibold mb-1" style={{ color: "var(--color-content-main)" }}>
            {title}
          </h3>

          {/* Descripción */}
          <p className="text-sm mb-3" style={{ color: "var(--color-content-muted)" }}>
            {description}
          </p>

          {/* Severidad + Acciones */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <SeverityIcon size={16} style={{ color: severityData.color }} />
              <span className="text-xs font-medium" style={{ color: severityData.color }}>
                {severity.charAt(0).toUpperCase() + severity.slice(1)}
              </span>
            </div>

            {/* Botón Marcar como leído */}
            <button
              onClick={() => onMarkAsRead(id)}
              className="text-xs font-medium px-3 py-1.5 rounded-full hover:opacity-80 transition-opacity"
              style={{
                backgroundColor: "var(--color-brand-main)",
                color: "#ffffff",
              }}
            >
              Marcar como leído
            </button>
          </div>
        </div>

        {/* Indicador de no leído */}
        {!isRead && (
          <div
            className="flex-shrink-0"
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "var(--color-brand-main)",
            }}
          ></div>
        )}
      </div>
    </div>
  );
}
