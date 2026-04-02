interface ChartItem {
  value: number;
  label: string;
}

interface BarChartComponentProps {
  data: ChartItem[];
  color?: string;
  suffix?: string;
}

export const BarChartComponent = ({ data, color = "#EAB308", suffix = " lux" }: BarChartComponentProps) => {
  const max = Math.max(...data.map((entry) => entry.value), 1);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white p-3">
      <div className="grid grid-cols-7 gap-1">
        {data.map((entry, idx) => {
          const height = Math.max(4, (entry.value / max) * 100);
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className="h-24 w-full bg-gray-100" />
              <div className="relative h-24 w-full">
                <div
                  className="absolute bottom-0 w-full rounded-t-md"
                  style={{ height: `${height}%`, backgroundColor: color }}
                />
              </div>
              <div className="w-full text-[10px] text-gray-500 truncate text-center">{entry.label}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 text-xs text-gray-500">{suffix}</div>
    </div>
  );
};
