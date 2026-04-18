"use client";

import { Filter } from "lucide-react";

interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

interface NotificationFiltersProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  unreadCount?: number;
}

export default function NotificationFilters({
  activeFilter,
  onFilterChange,
  unreadCount = 0,
}: NotificationFiltersProps) {
  const filters: FilterOption[] = [
    { id: "todas", label: "Todas" },
    { id: "criticos", label: "Críticos" },
    { id: "advertencias", label: "Advertencias" },
    { id: "informacion", label: "Información" },
  ];

  return (
    <div className="flex items-center gap-4 pb-4" style={{ borderBottomColor: "var(--color-outline-subtle)", borderBottomWidth: "1px" }}>
      <div className="flex items-center gap-2" style={{ color: "var(--color-content-muted)" }}>
        <Filter size={18} />
        <span className="text-sm font-medium">Filtrar:</span>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => onFilterChange(filter.id)}
            className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
            style={{
              backgroundColor: activeFilter === filter.id ? "var(--color-brand-main)" : "var(--color-surface-hover)",
              color: activeFilter === filter.id ? "#ffffff" : "var(--color-content-main)",
              border: activeFilter === filter.id ? "none" : `1px solid var(--color-outline-subtle)`,
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
