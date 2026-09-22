import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import Screen from "@/components/ui/Screen";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import { buscarEspecies, registrarDispositivo } from "@/lib/api";
import {
  buscarDispositivosEcultivo,
  leerDatosEsp32,
  escribirWifiAlEsp32,
  isBleAvailable,
} from "@/lib/ble";
import type { BleDeviceInfo, WifiScanResult } from "@/lib/ble";
import type { Especie } from "@/lib/types";
import UbicacionCultivo from '@/components/clima/UbicacionCultivo';
import { configuracionInicial } from '@/lib/clima';

const PASOS = ["Información", "Bluetooth", "Vincular", "Red Wi-Fi", "Listo"];

export default function AgregarPlantaScreen() {
  const router = useRouter();
  const [paso, setPaso] = useState(0);

  // Paso 1: info
  const [alias, setAlias] = useState("");
  const [configuracionClima, setConfiguracionClima] = useState(configuracionInicial);
  const [especieQuery, setEspecieQuery] = useState("");
  const [especies, setEspecies] = useState<Especie[]>([]);
  const [especieSel, setEspecieSel] = useState<Especie | null>(null);
  const [photo, setPhoto] = useState<{ uri: string } | null>(null);
  const [busyEspecie, setBusyEspecie] = useState(false);

  // Paso 2/3: BLE
  const [devices, setDevices] = useState<BleDeviceInfo[]>([]);
  const [scanning, setScanning] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<BleDeviceInfo | null>(null);
  const [reading, setReading] = useState(false);
  const [wifi, setWifi] = useState<WifiScanResult | null>(null);

  // Paso 4: WiFi
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registering, setRegistering] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Autocomplete de especies con debounce
  useEffect(() => {
    if (!especieQuery || especieQuery.trim().length < 2) return;
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      setBusyEspecie(true);
      try {
        const res = await buscarEspecies(especieQuery.trim());
        setEspecies(res.datos ?? []);
      } catch {
        setEspecies([]);
      } finally {
        setBusyEspecie(false);
      }
    }, 300);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [especieQuery]);

  const displayEspecies = especieQuery.trim().length >= 2 ? especies : [];

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.length) {
      setPhoto({ uri: result.assets[0].uri });
    }
  };

  const startScan = async () => {
    setError(null);
    if (!isBleAvailable()) {
      setError(
        "Bluetooth no está disponible. Esta función requiere una build de desarrollo (npx expo run:android). En Expo Go no puede vincular dispositivos."
      );
      return;
    }
    setScanning(true);
    setDevices([]);
    try {
      await buscarDispositivosEcultivo(setDevices, 12000);
      if (devices.length === 0) {
        setError("No se encontraron dispositivos. Verifica que esté encendido y cerca.");
      }
    } catch (e: any) {
      setError(e?.message ?? "Error al buscar dispositivos");
    } finally {
      setScanning(false);
    }
  };

  const readDevice = async (d: BleDeviceInfo) => {
    setError(null);
    setSelectedDevice(d);
    setReading(true);
    try {
      const data = await leerDatosEsp32(d.id);
      setWifi(data);
      if (data.redes.length > 0) setSsid(data.redes[0]);
      setPaso(3);
    } catch (e: any) {
      setError(e?.message ?? "No se pudo leer el dispositivo");
    } finally {
      setReading(false);
    }
  };

  const validateInfo = (): boolean => {
    if (!alias.trim()) {
      setError("Ponle un apodo a tu planta");
      return false;
    }
    if (!especieSel?.nombre_cientifico) {
      setError("Selecciona una especie del buscador");
      return false;
    }
    setError(null);
    return true;
  };

  const register = async () => {
    setError(null);
    if (!wifi?.mac) {
      setError("No se pudo obtener la MAC del dispositivo, cancela el registro");
      return;
    }
    setRegistering(true);
    try {
      // 1. Escribir credenciales Wi-Fi al ESP32
      await escribirWifiAlEsp32(selectedDevice!.id, ssid, password);

      // 2. Registrar en el backend
      const form = new FormData();
      form.append("alias", alias.trim());
      form.append("especie_nombre", especieSel!.nombre_comun ?? especieSel!.nombre_cientifico);
      form.append("nombre_cientifico", especieSel!.nombre_cientifico);
      form.append("mac_address", wifi.mac);
      if (configuracionClima.ubicacion_id) form.append('configuracion_clima', JSON.stringify(configuracionClima));
      if (photo) {
        form.append("photo", {
          uri: photo.uri,
          name: `planta_${Date.now()}.jpg`,
          type: "image/jpeg",
        } as any);
      }
      await registrarDispositivo(form);
      setPaso(4); // éxito
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo registrar la planta");
    } finally {
      setRegistering(false);
    }
  };

  const next = () => {
    if (paso === 0 && !validateInfo()) return;
    setError(null);
    setPaso((p) => p + 1);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={["top", "bottom", "left", "right"]}>
    <Screen padded={false}>
      <View className="flex-row items-center justify-between px-5 py-3 bg-white border-b border-outline-subtle">
        <Pressable onPress={() => (paso === 0 ? router.back() : setPaso(0))} className="flex-row items-center">
          <Feather name="arrow-left" size={22} color="#374151" />
          <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
        </Pressable>
        <Text className="text-lg font-bold text-content-main">Agregar Planta</Text>
        <View className="w-16" />
      </View>

      {/* Stepper */}
      <View className="flex-row justify-center gap-2 py-4 bg-white border-b border-outline-subtle">
        {PASOS.map((label, i) => (
          <View key={label} className="items-center">
            <View
              className={`w-8 h-8 rounded-full items-center justify-center ${
                i === paso ? "bg-brand-main" : i < paso ? "bg-brand-subtle" : "bg-bg-main border border-outline-strong"
              }`}
            >
              {i < paso ? (
                <Text className="text-brand-strong text-xs font-bold">✓</Text>
              ) : (
                <Text className={`text-xs font-bold ${i === paso ? "text-white" : "text-content-muted"}`}>{i + 1}</Text>
              )}
            </View>
            <Text className={`text-[9px] mt-1 ${i === paso ? "text-brand-strong font-bold" : "text-content-muted"}`}>{label}</Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        {error ? <View className="mb-4"><Alert variant="error" message={error} /></View> : null}

        {/* PASO 0: información de la planta */}
        {paso === 0 ? (
          <View className="gap-4">
            <Text className="text-xl font-bold text-content-main">Información de tu planta</Text>

            <Input label="Apodo de la planta" value={alias} onChangeText={setAlias} placeholder="Ej. Monstera del patio" />

            <View>
              <Text className="text-sm font-semibold text-content-main mb-2">Especie</Text>
              <View className="relative">
                <TextInput
                  value={especieQuery}
                  onChangeText={(t) => {
                    setEspecieQuery(t);
                    setEspecieSel(null);
                  }}
                  placeholder="Busca una especie..."
                  placeholderTextColor="#9CA3AF"
                  className="bg-white border border-outline-strong rounded-lg px-4 py-3 text-content-main"
                />
                {busyEspecie ? (
                  <Text className="text-xs text-content-muted mt-1 ml-1">Buscando...</Text>
                ) : null}
                {displayEspecies.length > 0 ? (
                  <View className="mt-2 bg-white border border-outline-strong rounded-xl overflow-hidden">
                    {displayEspecies.map((e, i) => (
                      <Pressable
                        key={e.id}
                        onPress={() => {
                          setEspecieSel(e);
                          setEspecieQuery(`${e.nombre_comun} — ${e.nombre_cientifico}`);
                          setEspecies([]);
                        }}
                        className={`px-4 py-3 ${i > 0 ? "border-t border-outline-subtle" : ""}`}
                      >
                        <Text className="text-content-main font-medium text-sm">{e.nombre_comun}</Text>
                        <Text className="text-content-muted text-xs italic">{e.nombre_cientifico}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
              {especieSel ? (
                <Text className="text-xs text-success-main mt-2">
                  ✓ {especieSel.nombre_comun} · {especieSel.nombre_cientifico}
                </Text>
              ) : null}
            </View>

            <View>
              <Text className="text-sm font-semibold text-content-main mb-2">Foto (opcional)</Text>
              <Pressable onPress={pickImage} className="h-36 rounded-2xl bg-surface-hover items-center justify-center overflow-hidden">
                {photo ? (
                  <Image source={{ uri: photo.uri }} className="w-full h-full" resizeMode="cover" />
                ) : (
                  <>
                    <Feather name="camera" size={28} color="#9CA3AF" />
                    <Text className="text-content-muted text-xs mt-2">Agregar foto</Text>
                  </>
                )}
              </Pressable>
            </View>

            <UbicacionCultivo value={configuracionClima} onChange={setConfiguracionClima} />
            <Button title="Continuar" onPress={next} />
          </View>
        ) : null}

        {/* PASO 1: descubrimiento Bluetooth */}
        {paso === 1 ? (
          <View className="gap-4 items-center pt-4">
            <View className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center">
              <Feather name="bluetooth" size={40} color="#3B82F6" />
            </View>
            <Text className="text-xl font-bold text-content-main text-center">Conexión Bluetooth</Text>
            <Text className="text-content-muted text-center text-sm leading-5">
              Asegúrate de que el dispositivo esté encendido, el Bluetooth de tu teléfono activado y el ESP32 cerca.
              Buscamos dispositivos cuyo nombre empiece con &quot;ECultivo&quot;.
            </Text>

            <Button title={scanning ? "Buscando..." : "Buscar Dispositivo"} onPress={startScan} isLoading={scanning} loadingText="Buscando..." className="w-full" />
            <Button title="Atrás" variant="outline" onPress={() => setPaso(0)} />
          </View>
        ) : null}

        {/* PASO 2: vinculación / lectura */}
        {paso === 2 ? (
          <View className="gap-4 items-center pt-4">
            <View className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center">
              <Feather name="bluetooth" size={40} color="#3B82F6" />
            </View>
            <Text className="text-xl font-bold text-content-main text-center">
              {reading ? "Leyendo dispositivo..." : "Dispositivos encontrados"}
            </Text>
            {reading ? (
              <Text className="text-content-muted text-center text-sm">
                Reconectando con el ESP32 para leer su MAC y las redes Wi-Fi disponibles...
              </Text>
            ) : null}
          </View>
        ) : null}

        {paso === 1 && devices.length > 0 ? (
          <View className="mt-2">
            {devices.map((d) => (
              <Pressable
                key={d.id}
                onPress={() => readDevice(d)}
                className="flex-row items-center gap-3 bg-white border border-outline-subtle rounded-xl p-4 mb-2 active:opacity-80"
              >
                <Feather name="bluetooth" size={20} color="#3B82F6" />
                <View className="flex-1">
                  <Text className="text-content-main font-semibold">{d.name}</Text>
                  <Text className="text-content-muted text-xs">{d.rssi} dBm</Text>
                </View>
                <Text className="text-brand-main font-semibold text-sm">Vincular →</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {/* PASO 3: red Wi-Fi */}
        {paso === 3 && wifi ? (
          <View className="gap-4">
            <Text className="text-xl font-bold text-content-main">Conectar a Wi-Fi</Text>
            <Text className="text-xs text-content-muted -mt-2">
              MAC del dispositivo: {wifi.mac || "No disponible"}
            </Text>

            {wifi.redes.length === 0 ? (
              <Alert variant="info" message="El dispositivo no reporta redes. Refresca o escanea de nuevo." />
            ) : (
              <View>
                <Text className="text-sm font-semibold text-content-main mb-2">Redes detectadas</Text>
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
              </View>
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
                <Pressable onPress={() => setShowPassword(!showPassword)} className="absolute right-4 top-0 bottom-0 justify-center" hitSlop={8}>
                  <Feather name={showPassword ? "eye" : "eye-off"} size={19} color="#4B5563" />
                </Pressable>
              </View>
              <Text className="text-xs text-content-muted mt-2">
                Tu contraseña no se envía por internet; solo se guarda en el dispositivo.
              </Text>
            </View>

            <Button title="✓ Vincular y Conectar" onPress={register} isLoading={registering} loadingText="Vincular y registrando..." />
            <Button title="Atrás" variant="outline" onPress={() => setPaso(1)} />
          </View>
        ) : null}

        {/* PASO 4: éxito */}
        {paso === 4 ? (
          <View className="items-center pt-6">
            <View className="w-20 h-20 rounded-full bg-success-subtle items-center justify-center mb-5">
              <Text className="text-success-main text-4xl">✓</Text>
            </View>
            <Text className="text-2xl font-bold text-content-main mb-2">¡Planta vinculada!</Text>
            <Text className="text-content-muted text-center text-sm leading-5 mb-4">
              <Text className="font-bold">{alias}</Text> ({especieSel?.nombre_comun}) se agregó a &quot;Mis Plantas&quot;.
            </Text>

            <View className="bg-bg-main rounded-2xl p-4 w-full mb-6 gap-1">
              <Text className="font-bold text-content-main mb-1">¿Qué sigue?</Text>
              <Text className="text-content-muted text-xs">• Los datos aparecerán en pocos minutos.</Text>
              <Text className="text-content-muted text-xs">• Recibirás alertas cuando la IA detecte estrés.</Text>
              <Text className="text-content-muted text-xs">• Usa el panel para controlar riego y bombas.</Text>
            </View>

            <Button title="Ir al Panel" onPress={() => router.replace("/(tabs)")} />
            <Button title="Registrar otra planta" variant="outline" className="mt-2" onPress={() => router.replace("/agregar-planta")} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
    </SafeAreaView>
  );
}
