export interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  dispositivoId: string | null;
}

export type PrediccionEstado =
  | "normal"
  | "estres_hidrico"
  | "exceso_humedad"
  | "poca_luz"
  | "alerta_ph"
  | "alerta_gas"
  | "sin_modelo";

export const ESTADO_ETIQUETAS: Record<string, string> = {
  normal: "Saludable",
  estres_hidrico: "Estrés Hídrico",
  exceso_humedad: "Exceso Humedad",
  poca_luz: "Poca Luz",
  alerta_ph: "pH Anormal",
  alerta_gas: "Gases Altos",
  sin_modelo: "Sin Modelo",
};

export const CLUSTER_ETIQUETAS: Record<number, { label: string; emoji: string }> = {
  0: { label: "Desviación Nutrientes", emoji: "🧪" },
  1: { label: "Crecimiento Óptimo", emoji: "🌱" },
  2: { label: "Entorno Estable", emoji: "🏡" },
};

export interface PlantData {
  id: string;
  alias: string;
  mac_address: string;
  image_url?: string | null;
  ultima_conexion?: string | null;
  estado_activo: boolean;
  fecha_vinculacion?: string | null;
  especie_id: number;
  nombre_cientifico: string;
  nombre_comun?: string | null;
  ultima_prediccion?: string | null;
  confianza?: number | null;
  horas_para_estres?: number | null;
  cluster_id?: number | null;
}

export interface SensorLectura {
  nombre: string;
  valor: number;
  unidad_medida: string;
}

export interface MedicionSocket {
  tiempo: string;
  ultima_conexion: string;
  dispositivo_id: string;
  mac_address: string;
  temp_aire?: number;
  hum_aire?: number;
  hum_tierra?: number;
  temp_tierra?: number;
  luz?: number;
  lluvia?: number;
  gas?: number;
  ph?: number;
  nitrogeno?: number;
  fosforo?: number;
  potasio?: number;
  conductividad?: number;
  salinidad?: number;
}

export interface StatusUpdateSocket {
  dispositivo_id: string;
  mac_address: string;
  prediccion: PrediccionEstado;
  confianza: number;
  horas_para_estres: number | null;
  cluster_id: number | null;
  cluster_message?: string;
}

export interface NotificacionSocket {
  id?: string;
  title?: string;
  message: string;
  type?: "error" | "warning" | "success" | "info";
  timestamp?: string;
}

export interface BackendNotification {
  id: string;
  tipo: string;
  severidad: "critica" | "media" | "baja";
  titulo: string;
  mensaje: string;
  fecha_hora: string;
  leido: boolean;
}

export type NotificacionSeveridad = "critico" | "advertencia" | "exito" | "informacion" | "normal";

export interface Notificacion {
  id: string;
  tipo: string;
  severidad: NotificacionSeveridad;
  titulo: string;
  mensaje: string;
  fecha_hora: string;
  leido: boolean;
}

export interface NotificacionesResponse {
  success: boolean;
  datos: BackendNotification[];
  unreadCount: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type TimeRangeOption = "realtime" | "24h" | "7d" | "30d";

export interface DatoGrafica {
  value: number;
  label: string;
}

export type SensoresGraficas = Record<string, DatoGrafica[]>;

export interface PrediccionPunto {
  tiempo: string;
  horas_para_estres: number | null;
  prediccion: string;
  confianza: number;
}

export interface PerfilUsuario {
  id: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  email: string;
}

export interface Especie {
  id: number;
  nombre_comun: string;
  nombre_cientifico: string;
}
