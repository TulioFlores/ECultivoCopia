import React from "react";
import { Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { CLUSTER_ETIQUETAS, ESTADO_ETIQUETAS } from "@/lib/types";

interface StatusBannerProps {
  prediccion?: string | null;
  confianza?: number | null;
  horasParaEstres?: number | null;
  clusterId?: number | null;
}

export default function StatusBanner({
  prediccion,
  confianza,
  horasParaEstres,
  clusterId,
}: StatusBannerProps) {
  const saludable = !prediccion || prediccion === "normal" || prediccion === "sin_modelo" || prediccion === null;
  const etiqueta = prediccion ? ESTADO_ETIQUETAS[prediccion] ?? "Sin Modelo" : "Sin datos";
  const confidence = confianza != null ? Math.round(confianza * 100) : null;

  const confColor = confidence == null
    ? "bg-outline-strong"
    : confidence >= 70
    ? "bg-green-500"
    : confidence >= 40
    ? "bg-amber-400"
    : "bg-red-500";

  const cluster =
    clusterId != null
      ? CLUSTER_ETIQUETAS[clusterId]
      : hardcodedCluster(clusterId);

  const horas = horasParaEstres ?? null;
  const critico = horas != null && horas <= 4;

  return (
    <View className="rounded-2xl bg-bg-main p-3 mt-3 gap-2">
      {/* Estado IA */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Feather
            name={saludable ? "check-circle" : "alert-triangle"}
            size={16}
            color={saludable ? "#44A944" : "#D32F2F"}
          />
          <Text className={`text-base font-bold ${saludable ? "text-success-main" : "text-error-main"}`}>
            {saludable ? "Saludable" : etiqueta}
          </Text>
        </View>
        {confidence != null ? (
          <Text className="text-sm font-bold text-content-main">{confidence}%</Text>
        ) : null}
      </View>

      {/* Barra de confianza */}
      {confidence != null ? (
        <View className="w-full h-1.5 bg-outline-strong rounded-full overflow-hidden">
          <View className={`h-full rounded-full ${confColor}`} style={{ width: `${confidence}%` }} />
        </View>
      ) : null}

      {/* Estrés estimado */}
      {horas != null ? (
        <View className="flex-row items-center gap-2">
          <Feather name="clock" size={14} color="#4B5563" />
          <Text className="text-content-muted text-sm">
            {critico
              ? "En condiciones críticas"
              : `Estrés estimado en ${horas.toFixed(1)}h`}
          </Text>
        </View>
      ) : null}

      {/* Cluster */}
      {cluster && clusterId != null && clusterId >= 0 ? (
        <View className="flex-row items-center gap-2">
          <Text className="text-content-muted text-sm">
            {cluster.emoji} {cluster.label}
          </Text>
        </View>
      ) : null}
      {clusterId != null && clusterId < 0 ? (
        <View className="flex-row items-center gap-2">
          <Text className="text-error-main text-xs font-semibold">⚠️ Lectura Anómala</Text>
        </View>
      ) : null}
    </View>
  );
}

function hardcodedCluster(c: number | null | undefined) {
  return null;
}
