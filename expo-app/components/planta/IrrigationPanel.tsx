import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Alert from "@/components/ui/Alert";
import { usePumpState } from "@/lib/usePumpState";
import * as api from "@/lib/api";
import AutomationControls from './AutomationControls';

interface IrrigationPanelProps {
  dispositivoId: string;
}

const BOMBAS = [
  { key: "B1", label: "B1 · Nitrógeno (N)" },
  { key: "B2", label: "B2 · Fósforo (P)" },
  { key: "B3", label: "B3 · Potasio (K)" },
  { key: "B4", label: "B4 · pH" },
];

export default function IrrigationPanel({ dispositivoId }: IrrigationPanelProps) {
  const { states, dosing, available, record } = usePumpState(dispositivoId);
  const [loadingAccion, setLoadingAccion] = useState<string | null>(null);
  const [mililitros, setMililitros] = useState("");
  const [dosisNutrientes, setDosisNutrientes] = useState<Record<string, string>>({});
  const [dosificando, setDosificando] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const send = async (accion: string) => {
    setMessage(null);
    setLoadingAccion(accion);
    try {
      const res = await api.controlarDispositivo(dispositivoId, accion);
      record(accion);
      setMessage({ type: "success", text: res.mensaje ?? "Comando enviado" });
    } catch (e) {
      setMessage({ type: "error", text: e instanceof Error ? e.message : "No se pudo enviar el comando" });
    } finally {
      setLoadingAccion(null);
    }
  };

  const dosificar = async () => {
    const ml = Number(mililitros);
    if (!ml || ml < 1 || ml > 1000) {
      setMessage({ type: "error", text: "Ingresa un valor entre 1 y 1000 ml" });
      return;
    }
    setMessage(null);
    setDosificando(true);
    try {
      const res = await api.controlarDispositivo(dispositivoId, "DOSIFICAR_RIEGO", ml);
      record("DOSIFICAR_RIEGO", undefined, res.duracion_ms);
      setMessage({ type: "success", text: res.mensaje ?? `Dosificando ${ml} ml` });
    } catch (e) {
      setMessage({ type: "error", text: e instanceof Error ? e.message : "No se pudo dosificar" });
    } finally {
      setDosificando(false);
    }
  };

  const dosificarNutriente = async (bomba: string) => {
    const ml = Number(dosisNutrientes[bomba]);
    if (!ml || ml < 1 || ml > 1000) {
      setMessage({ type: "error", text: "Ingresa una dosis entre 1 y 1000 ml" });
      return;
    }
    setMessage(null); setDosificando(true);
    try {
      const res = await api.controlarDispositivo(dispositivoId, "DOSIFICAR_FERTILIZANTE", ml, bomba);
      record("DOSIFICAR_FERTILIZANTE", bomba, res.duracion_ms);
      setMessage({ type: "success", text: res.mensaje ?? `Dosificando ${ml} ml en ${bomba}` });
    } catch (e) { setMessage({ type: "error", text: e instanceof Error ? e.message : "No se pudo dosificar" }); }
    finally { setDosificando(false); }
  };

  return (
    <View className="bg-white rounded-3xl border border-outline-subtle p-5">
      <View className="flex-row items-center gap-2 mb-4">
        <Feather name="droplet" size={20} color="#228B22" />
        <Text className="text-lg font-bold text-content-main">Panel de Control de Bombas</Text>
      </View>

      {!available && <Text className="mb-3 text-sm text-content-muted">Verificando estado de bombas. Apagar sigue disponible.</Text>}
      {message ? (
        <View className="mb-4">
          <Alert variant={message.type} message={message.text} />
        </View>
      ) : null}

      {/* Bomba principal de riego */}
      <AutomationControls key={dispositivoId} dispositivoId={dispositivoId} />
      <Text className="text-sm font-semibold text-content-main mb-2">Bomba de riego</Text>
      <View className="flex-row gap-2 mb-4">
        <ToggleButton label={states.B_NORMAL === false ? "Encender" : "Apagar"}
          active={states.B_NORMAL !== false} loading={!!loadingAccion || dosificando || (states.B_NORMAL === false && (!available || dosing.B_NORMAL))}
          onPress={() => send(states.B_NORMAL === false ? "B_NORMAL_ON" : "B_NORMAL_OFF")} />
        <Text>Estado estimado: {states.B_NORMAL === undefined ? "desconocido" : states.B_NORMAL ? "encendida" : "apagada"}</Text>
      </View>

      {/* Bombas peristálticas */}
      <Text className="text-xs text-content-muted mb-3">Para la demostración usa solo agua en todos los depósitos. N, P y K identifican los canales; no son una recomendación de fertilización.</Text>
      <Text className="text-sm font-semibold text-content-main mb-2">Bombas de nutrientes</Text>
      <View className="gap-2.5">
        {BOMBAS.map((b) => (
            <View key={b.key} className="flex-row items-center justify-between">
            <View className="flex-1 mr-2"><Text className="text-content-main text-sm font-medium">{b.label}</Text><Text className="text-xs text-content-muted">Estado estimado: {states[b.key] === undefined ? "desconocido" : states[b.key] ? "encendida" : "apagada"}</Text><TextInput value={dosisNutrientes[b.key] ?? ""} onChangeText={t => setDosisNutrientes(prev => ({ ...prev, [b.key]: t.replace(/[^0-9]/g, "").slice(0, 4) }))} placeholder="ml" placeholderTextColor="#9CA3AF" keyboardType="number-pad" className="mt-1 bg-white border border-outline-strong rounded-lg px-2 py-1.5 text-xs text-content-main" /></View>
            <View className="flex-row gap-2">
              <ToggleButton label={states[b.key] === false ? "Encender" : "Apagar"} active={states[b.key] !== false} loading={!!loadingAccion || dosificando || (states[b.key] === false && (!available || dosing[b.key]))} onPress={() => send(`${b.key}_${states[b.key] === false ? 'ON' : 'OFF'}`)} small />
            </View>
            <Pressable onPress={() => dosificarNutriente(b.key)} disabled={dosificando || !!loadingAccion || !available || dosing[b.key] || states[b.key] === true} className="ml-2 bg-brand-main rounded-lg px-2 py-2 active:opacity-80 disabled:opacity-50"><Text className="text-white text-[10px] font-semibold">Dosificar</Text></Pressable>
          </View>
        ))}
      </View>

      {/* Dosificador */}
      <View className="mt-5 bg-bg-main rounded-2xl p-4">
        <Text className="text-sm font-semibold text-content-main mb-2">Dosificar riego</Text>
        <Text className="text-xs text-content-muted mb-3">
          Cantidad en mililitros que inyectará la bomba de riego (1 a 1000 ml).
        </Text>
        <View className="flex-row gap-2">
          <TextInput
            value={mililitros}
            onChangeText={(t) => setMililitros(t.replace(/[^0-9]/g, "").slice(0, 4))}
            placeholder="ml"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            className="flex-1 bg-white border border-outline-strong rounded-lg px-4 py-3 text-content-main"
          />
          <Pressable
            onPress={dosificar}
            disabled={dosificando || !!loadingAccion || !available || dosing.B_NORMAL || states.B_NORMAL === true}
            className="bg-brand-main rounded-lg px-5 py-3 items-center justify-center active:opacity-80 disabled:opacity-50"
          >
            <Text className="text-white font-semibold">
              {dosificando ? "Enviando..." : "Dosificar"}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function ToggleButton({
  label,
  active,
  loading,
  onPress,
  small,
}: {
  label: string;
  active: boolean;
  loading?: boolean;
  onPress: () => void;
  small?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      className={`rounded-lg px-4 py-2 active:opacity-80 disabled:opacity-50 ${small ? "px-3 py-1.5" : ""} ${
        active ? "bg-red-700" : "bg-green-700"
      }`}
    >
      <Text className={`font-bold text-white ${small ? "text-xs" : "text-sm"}`}>
        {loading ? "..." : label}
      </Text>
    </Pressable>
  );
}
