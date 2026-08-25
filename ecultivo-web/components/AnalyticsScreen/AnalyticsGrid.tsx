"use client";

import React, { useState, useEffect } from 'react';
import { SensorChartCard } from './SensorChartCard';
import { Droplet, Thermometer, Sun, Cloud, ThermometerSun, CloudRain, Wind, Zap, Waves, FlaskConical, Beaker, Microscope, CircleDot, GitCompare } from 'lucide-react';
import { TimeRangeOption } from './RangoTiempo';
import { useSensoresGraficas } from './useSensoresGraficas';

interface AnalyticsGridProps {
  dispositivoId: string;
  rango: TimeRangeOption;
}

type ComparacionSensores = Record<string, { actual: any[]; anterior: any[] }>;

export const AnalyticsGrid = ({ dispositivoId, rango }: AnalyticsGridProps) => {
  const { sensores, cargando } = useSensoresGraficas(dispositivoId, rango);
  const [comparando, setComparando] = useState(false);
  const [datosComparacion, setDatosComparacion] = useState<ComparacionSensores | null>(null);
  const [cargandoComparacion, setCargandoComparacion] = useState(false);

  useEffect(() => {
    if (!comparando) {
      setDatosComparacion(null);
      return;
    }

    const fetchComparacion = async () => {
      setCargandoComparacion(true);
      try {
        const res = await fetch(
          `/api/sensores/${dispositivoId}/comparar?periodo=${rango}`,
          { credentials: 'include' }
        );
        const json = await res.json();
        if (json.sensores) {
          setDatosComparacion(json.sensores);
        }
      } catch (e) {
        console.error('Error cargando comparación:', e);
      } finally {
        setCargandoComparacion(false);
      }
    };

    fetchComparacion();
  }, [dispositivoId, rango, comparando]);

  return (
    <div>
      {/* Toggle comparar periodo */}
      <div className="flex items-center justify-end mb-4">
        <button
          onClick={() => setComparando(!comparando)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border ${
            comparando
              ? 'bg-brand-subtle border-brand-main text-brand-strong shadow-sm'
              : 'bg-surface border-outline-subtle text-content-muted hover:border-brand-main hover:text-brand-main'
          }`}
        >
          <GitCompare size={14} />
          Comparar con periodo anterior
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="HUM_TIERRA" label="Humedad del suelo" unit="%"
        icon={Droplet} socketProp="hum_tierra" colorVar="var(--color-sensor-soilhum-icon)"
        bgVar="bg-sensor-soilhum-bg" iconColorVar="text-sensor-soilhum-icon"
        maxVal={100} stepVal={20} rango={rango} datos={sensores?.hum_tierra ?? []} cargando={cargando}
        comparacion={datosComparacion?.hum_tierra ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="TEMP_TIERRA" label="Temperatura del suelo" unit="°C"
        icon={Thermometer} socketProp="temp_tierra" colorVar="var(--color-sensor-soiltemp-icon)"
        bgVar="bg-sensor-soiltemp-bg" iconColorVar="text-sensor-soiltemp-icon"
        maxVal={50} stepVal={10} rango={rango} datos={sensores?.temp_tierra ?? []} cargando={cargando}
        comparacion={datosComparacion?.temp_tierra ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="LUZ" label="Luminosidad" unit="lux"
        icon={Sun} socketProp="luz" colorVar="var(--color-sensor-light-icon)"
        bgVar="bg-sensor-light-bg" iconColorVar="text-sensor-light-icon"
        maxVal={0} stepVal={0} chartType="bar"
        statusLabel="Adecuada" statusColor="text-sensor-light-icon" statusBg="bg-sensor-light-icon"
        rango={rango} datos={sensores?.luz ?? []} cargando={cargando}
        comparacion={datosComparacion?.luz ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="HUM_AIRE" label="Humedad del aire" unit="%"
        icon={Cloud} socketProp="hum_aire" colorVar="var(--color-sensor-airhum-icon)"
        bgVar="bg-sensor-airhum-bg" iconColorVar="text-sensor-airhum-icon"
        maxVal={100} stepVal={20}
        statusLabel="Óptimo" statusColor="text-brand-strong" statusBg="bg-brand-main"
        rango={rango} datos={sensores?.hum_aire ?? []} cargando={cargando}
        comparacion={datosComparacion?.hum_aire ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="TEMP_AIRE" label="Temperatura del Aire" unit="°C"
        icon={ThermometerSun} socketProp="temp_aire" colorVar="var(--color-sensor-airtemp-icon)"
        bgVar="bg-sensor-airtemp-bg" iconColorVar="text-sensor-airtemp-icon"
        maxVal={50} stepVal={10} rango={rango} datos={sensores?.temp_aire ?? []} cargando={cargando}
        comparacion={datosComparacion?.temp_aire ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="LLUVIA" label="Detección de Lluvia" unit="%"
        icon={CloudRain} socketProp="lluvia" colorVar="var(--color-sensor-rain-icon)"
        bgVar="bg-sensor-rain-bg" iconColorVar="text-sensor-rain-icon"
        maxVal={100} stepVal={25}
        statusLabel="Monitoreando" statusColor="text-blue-500" statusBg="bg-blue-400"
        rango={rango} datos={sensores?.lluvia ?? []} cargando={cargando}
        comparacion={datosComparacion?.lluvia ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="GAS" label="Calidad del Aire (Gas)" unit="ppm"
        icon={Wind} socketProp="gas" colorVar="var(--color-sensor-gas-icon)"
        bgVar="bg-sensor-gas-bg" iconColorVar="text-sensor-gas-icon"
        maxVal={1000} stepVal={250}
        statusLabel="Limpio" rango={rango} datos={sensores?.gas ?? []} cargando={cargando}
        comparacion={datosComparacion?.gas ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="CONDUCTIVIDAD" label="Conductividad Eléctrica" unit="us/cm"
        icon={Zap} socketProp="conductividad" colorVar="var(--color-sensor-conductivity-icon)"
        bgVar="bg-sensor-conductivity-bg" iconColorVar="text-sensor-conductivity-icon"
        maxVal={5000} stepVal={1000} rango={rango} datos={sensores?.conductividad ?? []} cargando={cargando}
        comparacion={datosComparacion?.conductividad ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="SALINIDAD" label="Salinidad del Suelo" unit="dS/m"
        icon={Waves} socketProp="salinidad" colorVar="var(--color-sensor-salinity-icon)"
        bgVar="bg-sensor-salinity-bg" iconColorVar="text-sensor-salinity-icon"
        maxVal={10} stepVal={2} rango={rango} datos={sensores?.salinidad ?? []} cargando={cargando}
        comparacion={datosComparacion?.salinidad ?? null}
      />

      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="PH" label="Nivel de pH" unit="pH"
        icon={FlaskConical} socketProp="ph" colorVar="var(--color-sensor-ph-icon)"
        bgVar="bg-sensor-ph-bg" iconColorVar="text-sensor-ph-icon"
        maxVal={14} stepVal={2} statusLabel="Estable"
        rango={rango} datos={sensores?.ph ?? []} cargando={cargando}
        comparacion={datosComparacion?.ph ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="NITROGENO" label="Nitrógeno (N)" unit="mg/kg"
        icon={Beaker} socketProp="nitrogeno" colorVar="var(--color-sensor-n-icon)"
        bgVar="bg-sensor-n-bg" iconColorVar="text-sensor-n-icon"
        maxVal={100} stepVal={20} statusLabel="Estable"
        rango={rango} datos={sensores?.nitrogeno ?? []} cargando={cargando}
        comparacion={datosComparacion?.nitrogeno ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="FOSFORO" label="Fósforo (P)" unit="mg/kg"
        icon={Microscope} socketProp="fosforo" colorVar="var(--color-sensor-p-icon)"
        bgVar="bg-sensor-p-bg" iconColorVar="text-sensor-p-icon"
        maxVal={100} stepVal={20} statusLabel="Estable"
        rango={rango} datos={sensores?.fosforo ?? []} cargando={cargando}
        comparacion={datosComparacion?.fosforo ?? null}
      />
      <SensorChartCard
        dispositivoId={dispositivoId} sensorCode="POTASIO" label="Potasio (K)" unit="mg/kg"
        icon={CircleDot} socketProp="potasio" colorVar="var(--color-sensor-k-icon)"
        bgVar="bg-sensor-k-bg" iconColorVar="text-sensor-k-icon"
        maxVal={250} stepVal={50} statusLabel="Estable"
        rango={rango} datos={sensores?.potasio ?? []} cargando={cargando}
        comparacion={datosComparacion?.potasio ?? null}
      />
    </div>
    </div>
  );
};
