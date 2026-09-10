import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import {
  buscarDispositivosEcultivo,
  leerDatosEsp32,
  escribirWifiAlEsp32,
  isBleAvailable,
} from "@/lib/ble";
import type { BleDeviceInfo, WifiScanResult } from "@/lib/ble";

interface ChangeWifiModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ChangeWifiModal({ visible, onClose }: ChangeWifiModalProps) {
  const [state, setState] = useState<"idle" | "scanning" | "found" | "reading" | "networks" | "writing">("idle");
  const [devices, setDevices] = useState<BleDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<BleDeviceInfo | null>(null);
  const [wifi, setWifi] = useState<WifiScanResult | null>(null);
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const writingState = state === "writing";

  const reset = () => {
    setState("idle");
    setDevices([]);
    setSelectedDevice(null);
    setWifi(null);
    setSsid("");
    setPassword("");
    setError(null);
    setSuccess(null);
  };

  const startScan = async () => {
    setError(null);
    setSuccess(null);
    if (!isBleAvailable()) {
      setError("Bluetooth no disponible. Esta función requiere una build de desarrollo (npx expo run:android).");
      return;
    }
    setState("scanning");
    setDevices([]);
    try {
      await buscarDispositivosEcultivo(setDevices, 12000);
      if (devices.length === 0) {
        setError("No se encontraron dispositivos ECultivo. Verifica que esté encendido y cerca.");
      } else {
        setState("found");
      }
    } catch (e: any) {
      setError(e?.message ?? "Error al buscar dispositivos");
    }
  };

  const readDevice = async (d: BleDeviceInfo) => {
    setError(null);
    setSelectedDevice(d);
    setState("reading");
    try {
      const result = await leerDatosEsp32(d.id);
      setWifi(result);
      if (result.redes.length > 0) setSsid(result.redes[0]);
      setState("networks");
    } catch (e: any) {
      setError(e?.message ?? "No se pudo leer el dispositivo");
      setState("found");
    }
  };

  const refreshNetworks = async () => {
    if (!selectedDevice) return;
    setError(null);
    setState("reading");
    try {
      const result = await leerDatosEsp32(selectedDevice.id);
      setWifi(result);
      setState("networks");
    } catch (e: any) {
      setError(e?.message ?? "No se pudo refrescar la lista de redes");
      setState("networks");
    }
  };

  const apply = async () => {
    if (!selectedDevice || !ssid) return;
    setError(null);
    setSuccess(null);
    setState("writing");
    try {
      await escribirWifiAlEsp32(selectedDevice.id, ssid, password);
      setSuccess("¡Listo! El dispositivo se reconectará a la nueva red.");
      setTimeout(() => { reset(); onClose(); }, 1800);
    } catch (e: any) {
      setError(e?.message ?? "No se pudo enviar la configuración");
      setState("networks");
    }
  };

  return (
    <Modal visible={visible} onClose={() => { reset(); onClose(); }} title="Cambiar Red Wi-Fi">
      <View className="gap-4">
        {error ? <Alert variant="error" message={error} /> : null}
        {success ? <Alert variant="success" message={success} /> : null}

        {state === "idle" || state === "scanning" ? (
          <>
            <Text className="text-content-muted text-sm">
              {state === "scanning"
                ? "Buscando dispositivos ECultivo... Asegúrate de que el ESP32 esté encendido y el Bluetooth del teléfono activado."
                : "Para cambiar la red Wi-Fi necesitas conectarte por Bluetooth al dispositivo ECultivo. Asegúrate de tenerlo encendido y cerca."}
            </Text>
            <Button
              title={state === "scanning" ? "Buscando..." : "Buscar Dispositivo"}
              onPress={startScan}
              isLoading={state === "scanning"}
              loadingText="Buscando..."
              disabled={state === "scanning"}
            />
          </>
        ) : null}

        {state === "found" ? (
          <>
            <Text className="text-content-muted text-sm">
              Se encontraron {devices.length} dispositivo(s). Toca uno para leer su configuración:
            </Text>
            <ScrollView className="max-h-60">
              {devices.map((d) => (
                <Pressable
                  key={d.id}
                  onPress={() => readDevice(d)}
                  className="flex-row items-center gap-3 bg-bg-main rounded-xl p-3 mb-2 active:opacity-80"
                >
                  <Feather name="bluetooth" size={18} color="#3B82F6" />
                  <Text className="flex-1 text-content-main font-medium">{d.name}</Text>
                  <Text className="text-content-muted text-xs">{d.rssi} dBm</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Button title="Volver a buscar" variant="outline" onPress={startScan} />
          </>
        ) : null}

        {state === "reading" ? (
          <View className="items-center py-6">
            <Feather name="bluetooth" size={36} color="#3B82F6" />
            <Text className="text-content-muted mt-3">Leyendo configuración del dispositivo...</Text>
          </View>
        ) : null}

        {state === "networks" && wifi ? (
          <>
            <Text className="text-sm font-semibold text-content-main">Selecciona la red Wi-Fi</Text>
            <Text className="text-xs text-content-muted -mt-2">
              MAC del dispositivo: {wifi.mac || "No disponible (el ESP32 no la expone o aún no tiene red)"}
            </Text>

            {wifi.redes.length === 0 ? (
              <Alert variant="info" message="El dispositivo no reporta redes. Enciéndelo y refresca la lista." />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {wifi.redes.map((n) => (
                    <Pressable
                      key={n}
                      onPress={() => setSsid(n)}
                      className={`px-3 py-2 rounded-full border ${
                        ssid === n ? "bg-brand-main border-brand-main" : "bg-white border-outline-strong"
                      }`}
                    >
                      <Text className={`text-xs font-medium ${ssid === n ? "text-white" : "text-content-main"}`}>{n}</Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            )}

            <View>
              <Text className="text-sm font-semibold text-content-main mb-2">Contraseña de la red</Text>
              <View className="relative">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  className="bg-white border border-outline-strong rounded-lg px-4 py-3 pr-12 text-content-main"
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-0 bottom-0 justify-center"
                  hitSlop={8}
                >
                  <Feather name={showPassword ? "eye" : "eye-off"} size={19} color="#4B5563" />
                </Pressable>
              </View>
              <Text className="text-xs text-content-muted mt-2">
                Tu contraseña no se envía por internet; solo se guarda en el dispositivo.
              </Text>
            </View>

            <Button title="Vincular y Conectar" onPress={apply} isLoading={writingState} loadingText="Enviando..." />
            <Button title="Refrescar redes" variant="outline" onPress={refreshNetworks} />
          </>
        ) : null}
      </View>
    </Modal>
  );
}