interface ChartItem {
  label: string;
  value: number;
}

interface LineChartComponentProps {
  data: ChartItem[];
  color?: string;
  maxValue: number;
  stepValue: number;
  suffix?: string;
}

export const LineChartComponent = ({ data, color = "#10B981", maxValue, stepValue, suffix = "%" }: LineChartComponentProps) => {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white p-3">
      <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
        <span>Max {maxValue}{suffix}</span>
        <span>Step {stepValue}</span>
      </div>
      <div className="h-40 w-full bg-gradient-to-b from-emerald-100 to-white rounded-lg p-1">
        <div className="relative h-full w-full">
          <div className="absolute inset-0 flex items-end gap-1">
            {data.map((item, idx) => {
              const height = Math.min(100, Math.max(2, (item.value / maxValue) * 100));
              return (
                <div key={idx} className="relative h-full flex-1">
                  <div
                    className="mx-auto bg-emerald-500 rounded-t-full"
                    style={{ height: `${height}%`, width: "4px" }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1 text-[10px] text-gray-500">
        {data.map((item, idx) => (
          <span key={idx} className="truncate">{item.label}</span>
        ))}
      </div>
    </div>
  );
};
