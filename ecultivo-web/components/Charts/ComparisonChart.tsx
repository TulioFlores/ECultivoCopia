"use client";

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface ComparisonChartProps {
  actual: { value: number; label: string }[];
  anterior: { value: number; label: string }[];
  color: string;
  maxValue: number;
  stepValue: number;
  suffix: string;
  labelActual?: string;
  labelAnterior?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-tooltip-bg px-4 py-3 rounded-xl shadow-xl border border-outline-subtle backdrop-blur-sm">
      <p className="text-white opacity-60 text-[10px] font-medium uppercase tracking-wider mb-1">
        {label}
      </p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2 mt-1">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-white text-xs font-medium">
            {entry.name}:
          </span>
          <span className="text-white text-sm font-bold">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

const CustomLegend = ({ payload }: any) => {
  if (!payload) return null;
  return (
    <div className="flex justify-center gap-4 mt-3">
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-1.5">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-content-muted font-medium">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export const ComparisonChart = ({
  actual,
  anterior,
  color,
  maxValue,
  stepValue,
  suffix,
  labelActual = 'Actual',
  labelAnterior = 'Anterior',
}: ComparisonChartProps) => {
  // Merge both datasets by label for recharts
  const allLabels = [...new Set([...actual.map(d => d.label), ...anterior.map(d => d.label)])];

  const data = allLabels.map(label => {
    const actualPoint = actual.find(d => d.label === label);
    const anteriorPoint = anterior.find(d => d.label === label);
    return {
      label,
      actual: actualPoint?.value ?? null,
      anterior: anteriorPoint?.value ?? null,
    };
  });

  return (
    <div style={{ width: '100%', height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 10, right: 10, left: -10, bottom: 10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--color-outline-subtle)"
            opacity={0.3}
          />

          <XAxis
            dataKey="label"
            hide={true}
          />
          <YAxis
            hide={true}
            domain={[0, maxValue]}
          />

          <Tooltip content={<CustomTooltip />} />
          <Legend content={<CustomLegend />} />

          {/* Linea actual: solida */}
          <Line
            type="monotone"
            dataKey="actual"
            name={labelActual}
            stroke={color}
            strokeWidth={3}
            dot={false}
            activeDot={{
              r: 6,
              fill: color,
              stroke: 'var(--color-surface)',
              strokeWidth: 2,
            }}
            connectNulls
          />

          {/* Linea anterior: punteada */}
          <Line
            type="monotone"
            dataKey="anterior"
            name={labelAnterior}
            stroke={color}
            strokeWidth={2}
            strokeDasharray="8 4"
            strokeOpacity={0.45}
            dot={false}
            activeDot={{
              r: 5,
              fill: color,
              stroke: 'var(--color-surface)',
              strokeWidth: 2,
              fillOpacity: 0.45,
            }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
