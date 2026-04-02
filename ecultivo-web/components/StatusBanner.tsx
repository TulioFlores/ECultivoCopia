interface StatusBannerProps {
  status: "Saludable" | "En riesgo" | "Inactivo";
}

export const StatusBanner = ({ status }: StatusBannerProps) => {
  const isHealthy = status === "Saludable";
  const bg = isHealthy ? "bg-emerald-50" : status === "En riesgo" ? "bg-amber-50" : "bg-red-50";
  const text = isHealthy ? "text-emerald-700" : status === "En riesgo" ? "text-amber-700" : "text-red-700";

  return (
    <div className={`rounded-xl p-3 flex items-center gap-3 border ${bg} border-gray-100`}>
      <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${isHealthy ? "bg-emerald-100" : status === "En riesgo" ? "bg-amber-100" : "bg-red-100"}`}>
        {isHealthy ? "✓" : status === "En riesgo" ? "!" : "✕"}
      </span>
      <div>
        <p className="text-xs text-gray-500">Estado</p>
        <p className={`text-sm font-semibold ${text}`}>{status}</p>
      </div>
    </div>
  );
};
