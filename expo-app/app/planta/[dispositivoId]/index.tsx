import React, { useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import PlantCard from "@/components/planta/PlantCard";
import SensorsGrid from "@/components/planta/SensorsGrid";
import IrrigationPanel from "@/components/planta/IrrigationPanel";
import ChangeWifiModal from "@/components/planta/ChangeWifiModal";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import Screen from "@/components/ui/Screen";
import ChatbotLauncher from "@/components/chatbot/ChatbotLauncher";
import * as api from "@/lib/api";
import type { PlantData } from "@/lib/types";

const DEMO_DEVICE_ID = "demo-invernadero-principal";
const DEMO_PLANT: PlantData = {
  id: DEMO_DEVICE_ID,
  alias: "Mi tomate",
  mac_address: "24:0A:C4:00:01:10",
  image_url: "https://res.cloudinary.com/dgve05w75/image/upload/v1787198563/ecultivo/plantas/migyhobit4dgwovpjm7z.jpg",
  ultima_conexion: new Date().toISOString(),
  estado_activo: true,
  fecha_vinculacion: "2026-08-15T12:00:00.000Z",
  especie_id: 1,
  nombre_cientifico: "Solanum lycopersicum",
  nombre_comun: "Tomate",
  ultima_prediccion: "normal",
  confianza: 0.96,
  horas_para_estres: 48,
  cluster_id: 1,
};

export default function PlantaDetailScreen() {
  const { dispositivoId } = useLocalSearchParams<{ dispositivoId: string }>();
  const router = useRouter();
  const [plant, setPlant] = useState<PlantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [changeWifi, setChangeWifi] = useState(false);

  useEffect(() => {
    if (!dispositivoId) return;
    if (dispositivoId === DEMO_DEVICE_ID) {
      setPlant(DEMO_PLANT);
      setLoading(false);
      return;
    }
    api
      .obtenerDispositivo(dispositivoId as string)
      .then((res) => setPlant(res.datos))
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudo cargar la planta"))
      .finally(() => setLoading(false));
  }, [dispositivoId]);

  return (
    <Screen padded={false}>
      <View className="px-5 py-3 bg-white border-b border-outline-subtle">
        <Pressable onPress={() => router.back()} className="flex-row items-center">
          <Feather name="arrow-left" size={22} color="#374151" />
          <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
        </Pressable>
        <View className="flex-row items-center justify-between mt-4">
          <Text className="text-xl font-bold text-content-main">Detalle de la planta</Text>
          <Pressable
            onPress={() => setChangeWifi(true)}
            className="flex-row items-center gap-1 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5"
          >
            <Feather name="wifi" size={14} color="#2563EB" />
            <Text className="text-blue-600 font-semibold text-xs">Cambiar Wi-Fi</Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <Spinner message="Cargando planta..." />
      ) : error || !plant ? (
        <EmptyState icon="cloud-off" title="No se pudo cargar la planta" subtitle={error ?? "Verifica tu conexión."}>
          <Button title="Reintentar" onPress={() => router.back()} />
        </EmptyState>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
          <View className="gap-6">
            <PlantCard plant={plant} showActions={false} />

            <SensorsGrid dispositivoId={dispositivoId as string} />

            <IrrigationPanel dispositivoId={dispositivoId as string} />

            <Pressable
              onPress={() => router.push(`/planta/${dispositivoId}/analytics`)}
              className="bg-brand-subtle rounded-2xl p-4 active:opacity-80"
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Feather name="bar-chart-2" size={18} color="#228B22" />
                  <Text className="font-bold text-brand-strong">Ver análisis y gráficas</Text>
                </View>
                <Feather name="chevron-right" size={18} color="#228B22" />
              </View>
            </Pressable>
          </View>
        </ScrollView>
      )}

      <ChangeWifiModal visible={changeWifi} onClose={() => setChangeWifi(false)} />
      <ChatbotLauncher />
    </Screen>
  );
}
