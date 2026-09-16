import React, { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ScrollView, Text, View, RefreshControl } from "react-native";
import AppHeader from "@/components/AppHeader";
import PlantCard from "@/components/planta/PlantCard";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import ChatbotLauncher from "@/components/chatbot/ChatbotLauncher";
import Screen from "@/components/ui/Screen";
import * as api from "@/lib/api";
import { connectSocket } from "@/lib/socket";
import { useNotifications } from "@/lib/notifications";
import type { PlantData, StatusUpdateSocket, MedicionSocket } from "@/lib/types";
import { useRouter } from "expo-router";

// Modo demostración para capturas/publicidad. No modifica backend ni base de datos.
// Cambiar a false al terminar la sesión de fotos para volver a datos reales.
const DEMO_MODE = true;
const DEMO_PLANT: PlantData = {
  id: "demo-invernadero-principal",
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

export default function HomeScreen() {
  const router = useRouter();
  const { joinDevices } = useNotifications();
  const [plants, setPlants] = useState<PlantData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const plantsRef = useRef<PlantData[]>([]);
  const [, startTransition] = useTransition();

  useEffect(() => {
    plantsRef.current = plants;
  }, [plants]);

  const load = useCallback(async () => {
    if (DEMO_MODE) {
      setPlants([DEMO_PLANT]);
      setError(null);
      setLoading(false);
      joinDevices([DEMO_PLANT]);
      return;
    }
    try {
      const res = await api.listarDispositivos();
      const datos = res.datos ?? [];
      setPlants(datos);
      setError(null);
      joinDevices(datos);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar tus plantas");
    } finally {
      setLoading(false);
    }
  }, [joinDevices]);

  useEffect(() => {
    startTransition(() => { load(); });
  }, [load, startTransition]);

  // Suscripción a tiempo real
  useEffect(() => {
    const socket = connectSocket();
    const onStatus = (data: StatusUpdateSocket) => {
      setPlants((prev) =>
        prev.map((p) =>
          p.id === data.dispositivo_id
            ? {
                ...p,
                ultima_prediccion: data.prediccion,
                confianza: data.confianza,
                horas_para_estres: data.horas_para_estres,
                cluster_id: data.cluster_id,
              }
            : p
        )
      );
    };
    const onMeasurement = (data: MedicionSocket) => {
      setPlants((prev) =>
        prev.map((p) =>
          p.id === data.dispositivo_id
            ? { ...p, ultima_conexion: data.ultima_conexion ?? p.ultima_conexion }
            : p
        )
      );
    };
    socket.on("status-update", onStatus);
    socket.on("new-measurement", onMeasurement);
    return () => {
      socket.off("status-update", onStatus);
      socket.off("new-measurement", onMeasurement);
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleDelete = async (id: string, password: string) => {
    await api.eliminarDispositivo(id, password);
    setPlants((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <Screen padded={false}>
      <AppHeader />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#228B22" />}
      >
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-3xl font-bold text-content-main">Mis Plantas</Text>
            <Text className="text-content-muted text-sm mt-1">
              {loading ? "Cargando..." : `Monitoreando ${plants.length} ${plants.length === 1 ? "planta" : "plantas"}`}
            </Text>
          </View>
          <Button
            title="+ Planta"
            onPress={() => router.push("/agregar-planta")}
            className="px-3 py-2.5"
            style={{ width: 116, flexShrink: 0 }}
          />
        </View>

        {loading ? (
          <Spinner message="Cargando tus plantas..." />
        ) : error ? (
          <EmptyState
            icon="cloud-off"
            title="No pudimos conectarnos"
            subtitle={error}
          >
            <Button title="Reintentar" onPress={load} />
          </EmptyState>
        ) : plants.length === 0 ? (
          <EmptyState
            icon="feather"
            title="Aún no tienes plantas o dispositivos conectados"
            subtitle="Vincula un dispositivo ECultivo para empezar a monitorear tu cultivo en tiempo real."
          >
            <Button title="+ Agregar Planta" onPress={() => router.push("/agregar-planta")} />
          </EmptyState>
        ) : (
          <View className="flex-row flex-wrap -mx-2">
            {plants.map((p) => (
              <View key={p.id} className="w-full md:w-1/2 lg:w-1/3 px-2 mb-4">
                <PlantCard plant={p} onDelete={handleDelete} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <ChatbotLauncher />
    </Screen>
  );
}
