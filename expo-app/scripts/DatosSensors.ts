
// app/constants/sensors.ts
import { Feather } from '@expo/vector-icons'; // 👈 1. Importa esto

// 2. Definimos el tipo exacto para el nombre del icono
type IconName = keyof typeof Feather.glyphMap;
// Definimos la estructura de datos para tener autocompletado (TypeScript)
interface SensorData {
  id: string;
  icon: IconName; // Nombre del ícono de Feather
  label: string;
  value: string;
  color: string;
  bgColor?: string; // Opcional: para el fondo del icono

}

// Tus datos en un Array limpio
export const SENSORS_DATA: SensorData[] = [
  { 
    id: 'hum_air', 
    icon: 'wind', 
    label: 'Humedad Aire', 
    value: '62%', 
    color: '#8CF3FF',
    bgColor: 'bg-teal-50',
  },
  { 
    id: 'hum_soil', 
    icon: 'droplet', 
    label: 'Humedad Suelo', 
    value: '68%', 
    color: '#008DFF',
    bgColor: 'bg-blue-50'
  },
  { 
    id: 'temp', 
    icon: 'thermometer', 
    label: 'Temperatura', 
    value: '24°C', 
    color: '#F54927',
    bgColor: 'bg-orange-50'
  },
  { 
    id: 'light', 
    icon: 'sun', 
    label: 'Luz', 
    value: '850 lux', 
    color: '#FFF200',
    bgColor: 'bg-yellow-50'
  },
];