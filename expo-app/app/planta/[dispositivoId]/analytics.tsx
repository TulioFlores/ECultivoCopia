import React, { useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Screen from "@/components/ui/Screen";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import SensorChartCard from "@/components/charts/SensorChartCard";
import ChatbotLauncher from "@/components/chatbot/ChatbotLauncher";
import * as api from "@/lib/api";
import { connectSocket } from "@/lib/socket";
import type { SensoresGraficas, TimeRangeOption, MedicionSocket } from "@/lib/types";
import { SENSORES, SENSOR_CODES } from "@/lib/sensores";
import { SafeAreaView } from "react-native-safe-area-context";

const RANGOS: { key: TimeRangeOption; label: string }[] = [
  { key: "realtime", label: "Real Time ⚡" },
  { key: "24h", label: "Últimas 24h" },
  { key: "7d", label: "Últimos 7 días" },
  { key: "30d", label: "Últimos 30 días" },
];

export default function AnalyticsScreen() {
  const { dispositivoId } = useLocalSearchParams<{ dispositivoId: string }>();
  const router = useRouter();
  const [rango, setRango] = useState<TimeRangeOption>("30d");
  const [sensores, setSensores] = useState<SensoresGraficas>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!dispositivoId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await api.graficasSensores(dispositivoId, rango);
        if (!active) return;
        const normalized: SensoresGraficas = {};
        for (const code of SENSOR_CODES) {
          normalized[code] = (res.sensores?.[code.toLowerCase()] ?? res.sensores?.[code] ?? [])
            .filter((point) => point.value != null && String(point.value).trim() !== "" && Number.isFinite(Number(point.value)))
            .map((point) => ({ ...point, value: Number(point.value) }));
          if (rango === "realtime") normalized[code] = normalized[code].slice(-20);
        }
        setSensores(normalized);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "No se pudieron cargar las gráficas");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [rango, dispositivoId]);

  // Real time: suscripción a new-measurement (máx 20 puntos)
  React.useEffect(() => {
    if (rango !== "realtime" || !dispositivoId || loading || error) return;
    const socket = connectSocket();
    const joinDevice = () => socket.emit("join-device", dispositivoId);
    socket.on("connect", joinDevice);
    if (socket.connected) joinDevice();
    const onMeasurement = (data: MedicionSocket) => {
      if (data.dispositivo_id !== dispositivoId) return;
      setSensores((prev) => {
        const next: SensoresGraficas = { ...prev };
        const now = new Date();
        const label = now.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        for (const key of SENSOR_CODES) {
          const codeKey = key.toLowerCase();
          const v = (data as unknown as Record<string, number | undefined>)[codeKey];
          if (typeof v === "number" && Number.isFinite(v)) {
            const arr = [...(next[key] ?? [])];
            arr.push({ value: v, label });
            while (arr.length > 20) arr.shift();
            next[key] = arr;
          }
        }
        return next;
      });
    };
    socket.on("new-measurement", onMeasurement);
    return () => {
      socket.off("new-measurement", onMeasurement);
      socket.off("connect", joinDevice);
    };
  }, [rango, dispositivoId, loading, error]);

  return (
    <SafeAreaView className="flex-1 bg-bg-main" edges={["top"]}>
    <Screen padded={false}>
      <View className="px-5 py-3 bg-white border-b border-outline-subtle">
        <Pressable onPress={() => router.back()} className="flex-row items-center">
          <Feather name="arrow-left" size={22} color="#374151" />
          <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
        </Pressable>
        <Text className="text-xl font-bold text-content-main mt-4">Análisis de Sensores</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
        {/* Selector de rango */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4" contentContainerStyle={{ paddingRight: 12 }}>
          <View className="flex-row gap-2">
            {RANGOS.map((r) => (
              <Pressable
                key={r.key}
                onPress={() => setRango(r.key)}
                className={`px-4 py-2 rounded-full border ${
                  rango === r.key ? "bg-brand-subtle border-brand-subtle" : "bg-white border-outline-strong"
                }`}
              >
                <Text className={`text-sm font-medium ${rango === r.key ? "text-brand-strong" : "text-content-main"}`}>
                  {r.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {error ? <View className="mb-4"><Alert variant="error" message={error} /></View> : null}

        {loading ? (
          <Spinner message="Cargando datos de sensores..." />
        ) : (
          <View className="flex-row flex-wrap -mx-1.5">
            {SENSORES.map((s) => (
              <View key={s.code} className="w-full md:w-1/2 px-1.5 mb-3">
                <SensorChartCard sensor={s} data={sensores[s.code] ?? []} />
              </View>
            ))}
          </View>
        )}

        <View className="bg-blue-50 border border-blue-100 p-4 rounded-xl mt-2">
          <View className="flex-row items-center gap-2 mb-1">
            <Feather name="info" size={16} color="#2563EB" />
            <Text className="text-blue-800 font-bold text-sm">Entendiendo tus datos</Text>
          </View>
          <Text className="text-blue-600 text-xs leading-5">
            Las gráficas muestran tendencias históricas de tus sensores. Las lecturas dependen del intervalo configurado
            en tu dispositivo ESP32.
          </Text>
        </View>
      </ScrollView>
      <ChatbotLauncher />
    </Screen>
    </SafeAreaView>
  );
}
