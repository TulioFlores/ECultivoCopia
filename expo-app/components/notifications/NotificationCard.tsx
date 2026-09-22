import React from "react";
import { View, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import type { Notificacion, NotificacionSeveridad } from "@/lib/types";
import { formatoFechaHoraEs } from "@/lib/utils";

const SEVERIDAD_CONFIG: Record<
  NotificacionSeveridad,
  { label: string; bg: string; text: string; icon: React.ComponentProps<typeof Feather>["name"]; iconColor: string }
> = {
  critico: { label: "Crítico", bg: "bg-red-100", text: "text-red-700", icon: "alert-triangle", iconColor: "#D32F2F" },
  advertencia: { label: "Advertencia", bg: "bg-amber-100", text: "text-amber-700", icon: "alert-circle", iconColor: "#D97706" },
  exito: { label: "Éxito", bg: "bg-green-100", text: "text-green-700", icon: "check-circle", iconColor: "#16A34A" },
  informacion: { label: "Información", bg: "bg-blue-100", text: "text-blue-700", icon: "info", iconColor: "#2563EB" },
  normal: { label: "Normal", bg: "bg-gray-100", text: "text-gray-700", icon: "check-circle", iconColor: "#44A944" },
};

const TIPO_ICON: Record<string, { icon: React.ComponentProps<typeof Feather>["name"]; color: string }> = {
  riego: { icon: "droplet", color: "#16A34A" },
  humedad: { icon: "droplet", color: "#06B6D4" },
  temperatura: { icon: "thermometer", color: "#DC2626" },
  dispositivo: { icon: "battery-charging", color: "#7C3AED" },
  sistema: { icon: "zap", color: "#16A34A" },
  advertencia: { icon: "alert-triangle", color: "#F59E0B" },
  exito: { icon: "check-circle", color: "#16A34A" },
  ia: { icon: "cpu", color: "#228B22" },
};

interface NotificationCardProps {
  notification: Notificacion;
  onMarkRead?: (id: string) => void;
}

export default function NotificationCard({ notification, onMarkRead }: NotificationCardProps) {
  const sev = SEVERIDAD_CONFIG[notification.severidad] ?? SEVERIDAD_CONFIG.informacion;
  const tipo = TIPO_ICON[notification.tipo] ?? { icon: "bell" as const, color: "#6B7280" };

  return (
    <View
      className={`rounded-lg p-4 border ${
        notification.leido
          ? "bg-white border-outline-subtle opacity-70"
          : "bg-white border-green-200"
      }`}
      style={!notification.leido ? { shadowColor: "rgba(68,169,68,0.15)", shadowOpacity: 1, shadowRadius: 8 } : undefined}
    >
      <View className="flex-row items-start gap-3">
        <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: `${tipo.color}1a` }}>
          <Feather name={tipo.icon} size={17} color={tipo.color} />
        </View>
        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-2 mb-1">
            <View className={`rounded-full px-2 py-0.5 ${sev.bg}`}>
              <Text className={`text-[10px] font-bold uppercase ${sev.text}`}>{sev.label}</Text>
            </View>
            <Text className="text-content-muted text-xs flex-1 text-right">
              {formatoFechaHoraEs(notification.fecha_hora)}
            </Text>
          </View>
          <Text className="font-bold text-content-main text-sm">{notification.titulo}</Text>
          <Text className="text-content-muted text-sm leading-5 mt-0.5">{notification.mensaje}</Text>

          {!notification.leido && onMarkRead ? (
            <Pressable accessibilityRole="button" onPress={() => onMarkRead(notification.id)} className="mt-2 self-start max-w-full py-2">
              <Text className="text-brand-main font-semibold text-xs">Marcar como leído</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
