import { ReactNode } from "react";

interface AnalyticsCardProps {
  title: string;
  value: string;
  unit: string;
  status: "Excellent" | "Good" | "Warning" | "Critical";
  icon: string;
  iconBg: string;
  children: ReactNode;
}

const statusStyles: Record<AnalyticsCardProps['status'], string> = {
  Excellent: "bg-emerald-100 text-emerald-700",
  Good: "bg-sky-100 text-sky-700",
  Warning: "bg-amber-100 text-amber-700",
  Critical: "bg-red-100 text-red-700",
};

export const AnalyticsCard = ({ title, value, unit, status, icon, iconBg, children }: AnalyticsCardProps) => {
  return (
    <section className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`h-10 w-10 rounded-md flex items-center justify-center ${iconBg}`}>
            <span className="text-white text-lg">{icon}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}<span className="text-sm font-medium text-gray-500"> {unit}</span></p>
          </div>
        </div>
        <span className={`rounded-full px-2 py-1 text-xs font-bold ${statusStyles[status]}`}>{status}</span>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
};
