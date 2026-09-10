import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as api from "@/lib/api";
import { connectSocket } from "@/lib/socket";
import { sensorPorNombre, SOCKET_TO_NOMBRE } from "@/lib/sensores";
import type { SensorLectura, MedicionSocket } from "@/lib/types";
import { esDispositivoEnLinea, formatoTiempoEs } from "@/lib/utils";

interface SensorsGridProps {
  dispositivoId: string;
}

export default function SensorsGrid({ dispositivoId }: SensorsGridProps) {
  const [readings, setReadings] = useState<SensorLectura[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  useEffect(() => {
    api
      .ultimasLecturas(dispositivoId)
      .then((res) => {
        setReadings(res.datos ?? []);
        setLastUpdate(new Date().toISOString());
      })
      .catch(() => setReadings([]))
      .finally(() => setLoading(false));
  }, [dispositivoId]);

  // Socket: merge de mediciones nuevas por nombre amigable
  useEffect(() => {
    const socket = connectSocket();
    socket.emit("join-device", dispositivoId);
    const onMeasurement = (data: MedicionSocket) => {
      setLastUpdate(data.ultima_conexion ?? new Date().toISOString());
      const updates: [string, number][] = [];
      for (const [key, value] of Object.entries(SOCKET_TO_NOMBRE)) {
        const v = (data as unknown as Record<string, number | undefined>)[key];
        if (typeof v === "number") updates.push([value, v]);
      }
      if (updates.length === 0) return;
      setReadings((prev) => {
        const map = new Map(prev.map((r) => [r.nombre, r]));
        for (const [nombre, valor] of updates) {
          const existing = map.get(nombre);
          const sensor = sensorPorNombre(nombre);
          map.set(nombre, {
            nombre,
            valor,
            unidad_medida: existing?.unidad_medida ?? sensor?.unidad ?? "",
          });
        }
        return Array.from(map.values());
      });
    };
    socket.on("new-measurement", onMeasurement);
    return () => {
      socket.off("new-measurement", onMeasurement);
    };
  }, [dispositivoId]);

  const online = esDispositivoEnLinea(lastUpdate);

  return (
    <View>
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-xl font-bold text-content-main">Sensores</Text>
        <View className="flex-row items-center gap-2 rounded-full bg-success-subtle px-3 py-1">
          <View className={`w-2 h-2 rounded-full ${online ? "bg-green-500" : "bg-neutral-400"}`} />
          <Text className="text-[10px] font-bold uppercase text-success-main">
            {online ? "En Vivo" : "Desconectado"}
          </Text>
        </View>
      </View>

      {loading ? (
        <Text className="text-content-muted text-center py-8">Sincronizando sensores...</Text>
      ) : readings.length === 0 ? (
        <View className="items-center py-10 bg-white rounded-3xl border border-outline-subtle">
          <Feather name="cloud-off" size={32} color="#9CA3AF" />
          <Text className="text-content-muted mt-3">Sin lecturas recientes</Text>
        </View>
      ) : (
        <View className="flex-row flex-wrap -mx-1.5">
          {readings.map((r, i) => {
            const info = sensorPorNombre(r.nombre);
            const bg = info?.bg ?? "#F3F4F6";
            const color = info?.iconColor ?? "#6B7280";
            const icon = info?.icon ?? "activity";
            return (
              <View key={`${r.nombre}-${i}`} className="w-1/3 px-1.5 mb-3">
                <View className="bg-white rounded-2xl border border-outline-subtle p-3 items-center">
                  <View className="w-9 h-9 rounded-lg items-center justify-center mb-2" style={{ backgroundColor: bg }}>
                    <Feather name={icon} size={16} color={color} />
                  </View>
                  <Text className="text-[11px] text-content-muted text-center leading-3.5">
                    {r.nombre}
                  </Text>
                  <Text className="text-lg font-bold text-content-main mt-1">
                    {Number(r.valor).toFixed(1).replace(/\.0$/, "")}
                  </Text>
                  <Text className="text-[10px] text-content-muted">{r.unidad_medida}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      <Text className="text-content-muted text-xs mb-2">
        Última actualización: {formatoTiempoEs(lastUpdate ?? new Date().toISOString())} · Ver historial en Análisis
      </Text>
    </View>
  );
}