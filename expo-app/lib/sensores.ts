import { Feather } from "@expo/vector-icons";

export interface SensorInfo {
  code: string;
  nombre: string;
  unidad: string;
  bg: string;
  iconColor: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  maxVal?: number;
  stepVal?: number;
  chartType?: "line" | "bar";
}

export const SENSORES: SensorInfo[] = [
  { code: "HUM_TIERRA", nombre: "Humedad de la Tierra", unidad: "%", bg: "#E8F5E9", iconColor: "#2E7D32", icon: "droplet", maxVal: 100, stepVal: 20 },
  { code: "TEMP_TIERRA", nombre: "Temperatura de la Tierra", unidad: "°C", bg: "#FFCDD2", iconColor: "#D32F2F", icon: "thermometer", maxVal: 50, stepVal: 10 },
  { code: "LUZ", nombre: "Intensidad Lumínica", unidad: "lux", bg: "#FFF9C4", iconColor: "#FBC02D", icon: "sun", chartType: "bar" },
  { code: "HUM_AIRE", nombre: "Humedad del Aire", unidad: "%", bg: "#E0F7FA", iconColor: "#0097A7", icon: "droplet", maxVal: 100, stepVal: 20 },
  { code: "TEMP_AIRE", nombre: "Temperatura del Aire", unidad: "°C", bg: "#FFE0B2", iconColor: "#F57C00", icon: "thermometer", maxVal: 50, stepVal: 10 },
  { code: "LLUVIA", nombre: "Detección de Lluvia", unidad: "%", bg: "#E3F2FD", iconColor: "#1976D2", icon: "cloud-rain", maxVal: 100, stepVal: 25 },
  { code: "GAS", nombre: "Sensor de Gas", unidad: "ppm", bg: "#E1BEE7", iconColor: "#7B1FA2", icon: "wind", maxVal: 1000, stepVal: 250 },
  { code: "CONDUCTIVIDAD", nombre: "Conductividad", unidad: "us/cm", bg: "#FFFDE7", iconColor: "#F9A825", icon: "activity", maxVal: 5000, stepVal: 1000 },
  { code: "SALINIDAD", nombre: "Salinidad", unidad: "dS/m", bg: "#E0F7FA", iconColor: "#00838F", icon: "droplet", maxVal: 10, stepVal: 2 },
  { code: "PH", nombre: "Nivel de pH", unidad: "pH", bg: "#F3E5F5", iconColor: "#8E24AA", icon: "droplet", maxVal: 14, stepVal: 2 },
  { code: "NITROGENO", nombre: "Nitrógeno", unidad: "mg/kg", bg: "#E8EAF6", iconColor: "#3949AB", icon: "feather", maxVal: 100, stepVal: 20 },
  { code: "FOSFORO", nombre: "Fósforo", unidad: "mg/kg", bg: "#FBE9E7", iconColor: "#D84315", icon: "feather", maxVal: 100, stepVal: 20 },
  { code: "POTASIO", nombre: "Potasio", unidad: "mg/kg", bg: "#EFEBE9", iconColor: "#5D4037", icon: "feather", maxVal: 250, stepVal: 50 },
];

export function sensorPorNombre(nombreFriendly: string): SensorInfo | undefined {
  return SENSORES.find(
    (s) =>
      s.nombre.toLocaleLowerCase("es-MX") ===
      nombreFriendly.trim().toLocaleLowerCase("es-MX")
  );
}

// Mapeo de claves del socket/graphs → nombre amigable
export const SOCKET_TO_NOMBRE: Record<string, string> = {
  temp_aire: "Temperatura del Aire",
  hum_aire: "Humedad del Aire",
  hum_tierra: "Humedad de la Tierra",
  temp_tierra: "Temperatura de la Tierra",
  luz: "Intensidad Lumínica",
  lluvia: "Detección de Lluvia",
  gas: "Sensor de Gas",
  ph: "Nivel de pH",
  nitrogeno: "Nitrógeno",
  fosforo: "Fósforo",
  potasio: "Potasio",
  conductividad: "Conductividad",
  salinidad: "Salinidad",
};

// Códigos backend para graficas (mismos keys que respuesta de /graficas)
export const SENSOR_CODES = SENSORES.map((s) => s.code);