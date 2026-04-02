export type TimeRangeOption = "24h" | "7d" | "30d";

interface RangoTiempoProps {
  currentRange: TimeRangeOption;
  onRangeChange: (value: TimeRangeOption) => void;
}

export const RangoTiempo = ({ currentRange, onRangeChange }: RangoTiempoProps) => {
  const options: Array<{ key: TimeRangeOption; label: string }> = [
    { key: "24h", label: "Últimas 24h" },
    { key: "7d", label: "Últimos 7 días" },
    { key: "30d", label: "Últimos 30 días" },
  ];

  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h4 className="text-sm font-bold text-gray-700">Rango de Tiempo</h4>
        <p className="text-xs text-gray-400">Selecciona el periodo de los datos</p>
      </div>

      <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1">
        {options.map((opt) => (
          <button
            key={opt.key}
            onClick={() => onRangeChange(opt.key)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${currentRange === opt.key ? "bg-emerald-50 text-emerald-700" : "text-gray-500"}`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};
