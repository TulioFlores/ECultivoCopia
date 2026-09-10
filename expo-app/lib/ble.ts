// Comunicación Bluetooth Low Energy con los módulos ESP32 de ECultivo.
// UUIDs replicados del flujo Web Bluetooth de ecultivo-web (AddPlantModal).
import { Platform } from "react-native";

export const BLE_SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
export const BLE_WIFI_LIST_CHAR = "beb5483e-36e1-4688-b7f5-ea07361b26a8";
export const BLE_MAC_CHAR = "c3a1b2d4-1234-5678-abcd-ef0123456789";
export const BLE_WIFI_CONFIG_CHAR = "a14b6279-d6eb-460e-927f-5a81e3a9fa0b";

let BleManager: any = null;

try {
  if (Platform.OS !== "web") {
    // @ts-ignore - módulo nativo; no disponible en Expo Go
    const module = require("react-native-ble-plx");
    BleManager = module.BleManager;
  }
} catch {
  BleManager = null;
}

export function isBleAvailable(): boolean {
  return !!BleManager;
}

export interface BleDeviceInfo {
  id: string;
  name: string;
  rssi: number;
}

export interface WifiScanResult {
  mac: string;
  redes: string[];
}

export async function buscarDispositivosEcultivo(
  onFound: (devices: BleDeviceInfo[]) => void,
  timeoutMs = 12000
): Promise<void> {
  if (!isBleAvailable()) {
    throw new Error(
      "Bluetooth no está disponible en Expo Go. Ejecuta la app con una build de desarrollo (npx expo run:android)."
    );
  }
  const manager = new BleManager();
  const found = new Map<string, BleDeviceInfo>();

  const finish = () => manager.stopDeviceScan();

  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      finish();
      resolve();
    }, timeoutMs);

    try {
      manager.startDeviceScan(null, { namePrefix: "ECultivo", allowDuplicates: false }, (error: any, device: any) => {
        if (error) {
          clearTimeout(timeout);
          finish();
          reject(error);
          return;
        }
        if (device?.name) {
          found.set(device.id, {
            id: device.id,
            name: device.name,
            rssi: device.rssi ?? 0,
          });
          onFound(Array.from(found.values()));
        }
      });
    } catch (e) {
      clearTimeout(timeout);
      finish();
      reject(e);
    }
  });

  manager.destroy();
}

export async function leerDatosEsp32(
  deviceId: string
): Promise<{ mac: string; redes: string[] }> {
  if (!isBleAvailable()) throw new Error("Bluetooth no disponible");
  const manager = new BleManager();

  const connectar = () =>
    manager.connectToDevice(deviceId, { requestMTU: 256 });
  const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

  try {
    // Reintentos con backoff como en web
    let device: any = null;
    for (let i = 0; i < 5; i++) {
      try {
        device = await connectar();
        break;
      } catch (e: any) {
        if (i === 4) throw e;
        await esperar((i + 1) * 1200);
      }
    }
    if (!device) throw new Error("No se pudo conectar con el dispositivo");

    // Estabilizar conexión (NimBLE / MTU)
    await esperar(600);
    await device.discoverAllServicesAndCharacteristics();

    // Leer característica de MAC
    let mac = "";
    try {
      const macChar = await device.readCharacteristicForService(BLE_SERVICE_UUID, BLE_MAC_CHAR);
      mac = macChar.value ? decodeBase64(macChar.value) : "";
    } catch {
      mac = "";
    }

    // Leer lista de redes Wi-Fi
    let redes: string[] = [];
    const wifiChar = await device.readCharacteristicForService(BLE_SERVICE_UUID, BLE_WIFI_LIST_CHAR);
    if (wifiChar.value) {
      const raw = decodeBase64(wifiChar.value);
      const parts = raw.split("|");
      const netPart = parts.length > 1 ? parts[1] : parts[0];
      redes = netPart
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s && s !== "Sin redes");
    }

    return { mac, redes };
  } finally {
    try {
      await manager.cancelDeviceConnection(deviceId);
    } catch {
      /* ignorar */
    }
    await esperar(800);
    manager.destroy();
  }
}

export async function escribirWifiAlEsp32(
  deviceId: string,
  ssid: string,
  password: string
): Promise<void> {
  if (!isBleAvailable()) throw new Error("Bluetooth no disponible");
  const manager = new BleManager();

  const connectar = () =>
    manager.connectToDevice(deviceId, { requestMTU: 256 });
  const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

  try {
    let device: any = null;
    for (let i = 0; i < 5; i++) {
      try {
        device = await connectar();
        break;
      } catch (e: any) {
        if (i === 4) throw e;
        await esperar((i + 1) * 1200);
      }
    }
    if (!device) throw new Error("No se pudo conectar con el dispositivo");

    await esperar(600);
    await device.discoverAllServicesAndCharacteristics();

    const payload = `${ssid},${password}`;
    await device.writeCharacteristicWithResponseForService(
      BLE_SERVICE_UUID,
      BLE_WIFI_CONFIG_CHAR,
      encodeBase64(payload)
    );
  } finally {
    try {
      await manager.cancelDeviceConnection(deviceId);
    } catch {
      /* ignorar */
    }
    await esperar(800);
    manager.destroy();
  }
}

function decodeBase64(str: string): string {
  // atob + encodeURIComponent handle UTF-8 seguro (RN Hermes provee globalThis.atob)
  return decodeURIComponent(
    Array.from(atob(str), (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join("")
  );
}

function encodeBase64(str: string): string {
  return btoa(
    encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16)))
  );
}