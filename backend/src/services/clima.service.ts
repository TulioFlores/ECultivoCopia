import { z } from 'zod';

const numberOrNull = z.number().finite().nullable();
const forecastSchema = z.object({
  timezone: z.string(),
  current: z.object({ time: z.number(), temperature_2m: numberOrNull, relative_humidity_2m: numberOrNull,
    precipitation: numberOrNull, wind_speed_10m: numberOrNull, weather_code: numberOrNull }),
  hourly: z.object({ time: z.array(z.number()), temperature_2m: z.array(numberOrNull),
    precipitation_probability: z.array(numberOrNull), precipitation: z.array(numberOrNull) }),
  daily: z.object({ time: z.array(z.number()), temperature_2m_max: z.array(numberOrNull),
    temperature_2m_min: z.array(numberOrNull), precipitation_sum: z.array(numberOrNull),
    precipitation_probability_max: z.array(numberOrNull) }),
}).refine(v => v.hourly.time.length >= 24 && v.daily.time.length >= 7 &&
  Object.values(v.hourly).every(a => a.length === v.hourly.time.length) &&
  Object.values(v.daily).every(a => a.length === v.daily.time.length), 'Pronóstico incompleto');

export type Forecast = z.infer<typeof forecastSchema>;
export type WeatherResult = { pronostico: Forecast; actualizado_en: string; dato_actualizado_en: string; desactualizado: boolean };
const TTL = 5 * 60_000;
const MAX_STALE = 6 * 60 * 60_000;

// Caché acotada por coordenadas; coalescencia de solicitudes concurrentes y espera tras fallos.
export function createWeatherService(fetcher: typeof fetch = fetch, now = Date.now) {
  const cache = new Map<string, { at: number; retryAt: number; result?: WeatherResult }>();
  const pending = new Map<string, Promise<WeatherResult>>();
  return async (location: { latitud: number; longitud: number; zona_horaria: string }, forceRefresh = false): Promise<WeatherResult> => {
    const key = `${location.latitud},${location.longitud},${location.zona_horaria}`;
    const entry = cache.get(key);
    if (!forceRefresh && entry?.result && now() - entry.at < TTL) return entry.result;
    const stale = () => entry?.result && now() - entry.at < MAX_STALE
      ? { ...entry.result, desactualizado: true } : null;
    if (!forceRefresh && entry && now() < entry.retryAt) {
      const previous = stale();
      if (previous) return previous;
      throw new Error('Proveedor meteorológico temporalmente no disponible');
    }
    const inFlight = pending.get(key);
    if (inFlight) return inFlight;
    const operation = (async () => {
      try {
        const apiKey = process.env.OPEN_METEO_API_KEY;
        const url = new URL(apiKey ? 'https://customer-api.open-meteo.com/v1/forecast' : 'https://api.open-meteo.com/v1/forecast');
        url.search = new URLSearchParams({ latitude: String(location.latitud), longitude: String(location.longitud),
          timezone: location.zona_horaria, timeformat: 'unixtime', forecast_days: '8',
          temperature_unit: 'celsius', wind_speed_unit: 'kmh', precipitation_unit: 'mm',
          current: 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code',
          hourly: 'temperature_2m,precipitation_probability,precipitation',
          daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max',
          ...(apiKey ? { apikey: apiKey } : {}) }).toString();
        const response = await fetcher(url, { signal: AbortSignal.timeout(7000) });
        if (!response.ok) throw new Error('Proveedor meteorológico no disponible');
        const pronostico = forecastSchema.parse(await response.json());
        const result = {
          pronostico,
          actualizado_en: new Date(now()).toISOString(),
          dato_actualizado_en: new Date(pronostico.current.time * 1000).toISOString(),
          desactualizado: false,
        };
        if (cache.size >= 500) cache.delete(cache.keys().next().value!);
        cache.set(key, { at: now(), retryAt: 0, result });
        return result;
      } catch {
        if (cache.size >= 500) cache.delete(cache.keys().next().value!);
        cache.set(key, { at: entry?.at ?? 0, result: entry?.result, retryAt: now() + 60_000 });
        const previous = stale();
        if (previous) return previous;
        throw new Error('No se pudo actualizar el clima. Intenta de nuevo más tarde.');
      } finally { pending.delete(key); }
    })();
    pending.set(key, operation);
    return operation;
  };
}

export const obtenerPronostico = createWeatherService();

export function resumirClima(weather: WeatherResult, now = Date.now()) {
  const p = weather.pronostico;
  const horas = p.hourly.time.map((time, i) => ({ tiempo: new Date(time * 1000).toISOString(),
    temperatura: p.hourly.temperature_2m[i], probabilidad_lluvia: p.hourly.precipitation_probability[i],
    precipitacion: p.hourly.precipitation[i] }))
    .filter(h => Date.parse(h.tiempo) >= Math.floor(now / 3600000) * 3600000).slice(0, 24);
  return { actualizado_en: weather.actualizado_en, dato_actualizado_en: weather.dato_actualizado_en,
    desactualizado: weather.desactualizado,
    zona_horaria: p.timezone, fuente: 'Open-Meteo',
    actual: { tiempo: new Date(p.current.time * 1000).toISOString(), temperatura: p.current.temperature_2m,
      humedad: p.current.relative_humidity_2m, viento: p.current.wind_speed_10m, precipitacion: p.current.precipitation },
    horas, dias: p.daily.time.slice(0, 7).map((time, i) => ({ tiempo: new Date(time * 1000).toISOString(),
      minima: p.daily.temperature_2m_min[i], maxima: p.daily.temperature_2m_max[i],
      precipitacion: p.daily.precipitation_sum[i], probabilidad_lluvia: p.daily.precipitation_probability_max[i] })) };
}

export function avisosClima(clima: ReturnType<typeof resumirClima>, cultivo: {
  tipo_espacio: string | null; recibe_lluvia: boolean | null; hum_tierra?: number | null; tiempo?: string | Date | null;
  especie?: string | null; temperatura_aire_optima?: number | null;
}, now = Date.now()): string[] {
  if (clima.desactualizado) return ['Pronóstico desactualizado: consulta las lecturas del sensor antes de tomar decisiones.'];
  if (cultivo.tipo_espacio !== 'exterior') return ['El pronóstico corresponde al exterior; el clima dentro del cultivo puede ser distinto.'];
  const avisos: string[] = [];
  const temperaturas = clima.horas.flatMap(h => h.temperatura === null ? [] : [h.temperatura]);
  if (temperaturas.length < 24) avisos.push('El pronóstico horario está incompleto; no permite descartar episodios de frío o calor.');
  if (cultivo.temperatura_aire_optima != null && temperaturas.some(t => Math.abs(t - cultivo.temperatura_aire_optima!) >= 5)) {
    avisos.push(`Para ${cultivo.especie ?? 'esta especie'}, la referencia de temperatura del aire guardada es ${cultivo.temperatura_aire_optima} °C. El pronóstico de 24 horas va de ${Math.min(...temperaturas)} a ${Math.max(...temperaturas)} °C; el programador puede usar esta diferencia para ajustar la estrategia de riego.`);
  }
  if (temperaturas.some(t => t <= 0)) avisos.push('Posible helada exterior en las próximas 24 horas. Revisa la protección del cultivo.');
  if (temperaturas.some(t => t >= 35)) avisos.push('Calor exterior de 35 °C o más previsto. Vigila la humedad del suelo y la respuesta de la planta.');
  const lluvia = clima.horas.slice(0, 6).some(h => (h.probabilidad_lluvia ?? 0) >= 70 && (h.precipitacion ?? 0) >= 1);
  if (lluvia && cultivo.recibe_lluvia) {
    const edad = cultivo.tiempo ? now - new Date(cultivo.tiempo).getTime() : Infinity;
    const sensorReciente = edad >= 0 && edad < 3600000 && cultivo.hum_tierra != null;
    avisos.push(sensorReciente
      ? `Lluvia probable en las próximas 6 horas; humedad del suelo medida: ${cultivo.hum_tierra}%. El sistema puede reducir o posponer el riego si la regla de la especie y la lectura del sensor lo confirman.`
      : 'Lluvia probable en las próximas 6 horas. Falta una lectura reciente de humedad del suelo para calcular un ajuste de riego confiable.');
  } else if (cultivo.recibe_lluvia && clima.actual.precipitacion != null && clima.actual.precipitacion > 0) {
    avisos.push(`Está lloviendo ahora (${clima.actual.precipitacion} mm). El sistema puede considerar esta precipitación junto con la humedad del suelo antes de iniciar riego.`);
  }
  if (!avisos.length) avisos.push('No se prevé lluvia relevante en las próximas 6 horas; el riego puede evaluarse con la humedad del suelo y la demanda de la especie.');
  return avisos;
}
