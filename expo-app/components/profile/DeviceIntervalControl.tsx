import React, { useEffect, useState } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import * as api from "@/lib/api";
import type { PlantData } from "@/lib/types";

const PRESETS = [
  { label: "15 s", ms: 15_000 },
  { label: "1 min", ms: 60_000 },
  { label: "15 min", ms: 900_000 },
];

export default function DeviceIntervalControl() {
  const [devices, setDevices] = useState<PlantData[]>([]);
  const [selected, setSelected] = useState<string>("todas");
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    api
      .listarDispositivos()
      .then((res) => setDevices(res.datos ?? []))
      .catch(() => {});
  }, []);

  const send = async (intervaloMs: number) => {
    if (intervaloMs < 5_000 || intervaloMs > 86_400_000) {
      setMessage({ type: "error", text: "El intervalo debe estar entre 5 segundos y 24 horas." });
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      await api.configurarIntervalo(selected, intervaloMs);
      setMessage({
        type: "success",
        text: `Configuración enviada: los dispositivos reportarán cada ${Math.round(intervaloMs / 1000)}s por MQTT.`,
      });
    } catch (e) {
      setMessage({ type: "error", text: e instanceof Error ? e.message : "No se pudo configurar el intervalo." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-white rounded-3xl border border-outline-subtle p-5">
      <Text className="text-lg font-bold text-content-main mb-1">Intervalo del ESP32</Text>
      <Text className="text-content-muted text-sm mb-4">
        Controla qué tan seguido tu dispositivo envía mediciones al servidor.
      </Text>

      {/* Selector de dispositivo */}
      <Text className="text-sm font-semibold text-content-main mb-2">Dispositivo</Text>
      <ScrollViewHorizontal options={[{ id: "todas", label: "Todos mis dispositivos" }, ...devices.map((d) => ({ id: d.id, label: d.alias }))]} selected={selected} onSelect={setSelected} />

      {/* Presets */}
      <Text className="text-sm font-semibold text-content-main mb-2 mt-4">Intervalo rápido</Text>
      <View className="flex-row gap-2">
        {PRESETS.map((p) => (
          <Pressable
            key={p.label}
            onPress={() => send(p.ms)}
            disabled={loading}
            className="flex-1 bg-brand-subtle rounded-lg py-2.5 items-center active:opacity-80"
          >
            <Text className="text-brand-strong font-semibold">{p.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Personalizado */}
      <View className="flex-row gap-2 mt-3">
        <View className="flex-1">
          <TextInput
            value={custom}
            onChangeText={setCustom}
            placeholder="Segundos (5 a 86400)"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            className="bg-bg-main border border-outline-strong rounded-lg px-4 py-3 text-content-main"
          />
        </View>
        <Button
          title="Aplicar"
          className="w-auto px-6"
          isLoading={loading}
          disabled={!custom}
          onPress={() => send(Number(custom))}
        />
      </View>
      <Text className="text-xs text-content-muted mt-2">
        Se publica en el tópico MQTT <Text className="font-mono">cultivo/config/&lt;MAC&gt;</Text> con el intervalo en milisegundos.
      </Text>

      {message ? (
        <View className="mt-3">
          <Alert variant={message.type} message={message.text} />
        </View>
      ) : null}
    </View>
  );
}

function ScrollViewHorizontal({ options, selected, onSelect }: {
  options: { id: string; label: string }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((o) => (
        <Pressable
          key={o.id}
          onPress={() => onSelect(o.id)}
          className={`px-3 py-2 rounded-full border ${
            selected === o.id ? "bg-brand-main border-brand-main" : "bg-white border-outline-strong"
          }`}
        >
          <Text className={`text-xs font-medium ${selected === o.id ? "text-white" : "text-content-main"}`}>
            {o.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}