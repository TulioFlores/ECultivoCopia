interface SensorReading {
  label: string;
  value: string;
  type: string;
  unit: string;
}

const SAMPLE_READINGS: SensorReading[] = [
  { label: "Humedad del Suelo", value: "42%", unit: "%", type: "HUM_TIERRA" },
  { label: "Temp de la Tierra", value: "22°C", unit: "°C", type: "TEMP_TIERRA" },
  { label: "Humedad del Aire", value: "65%", unit: "%", type: "HUM_AIRE" },
  { label: "Luminosidad", value: "320 lux", unit: "lux", type: "LUZ" },
];

export const SensorReadingsGrid = ({
  usuarioId = "demo",
  dispositivoId = "demo"
}: { usuarioId?: string; dispositivoId?: string }) => {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <header className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-700">Lecturas recientes</h3>
        <span className="text-xs text-gray-400">{usuarioId} · {dispositivoId}</span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {SAMPLE_READINGS.map((item) => (
          <article key={item.type} className="rounded-xl bg-gray-50 p-3">
            <p className="text-xs text-gray-500">{item.label}</p>
            <p className="text-lg font-bold text-gray-800">{item.value}</p>
          </article>
        ))}
      </div>
    </section>
  );
};
