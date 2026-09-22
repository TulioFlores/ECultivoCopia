import React from "react";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LineChart, BarChart } from "react-native-gifted-charts";
import type { DatoGrafica } from "@/lib/types";
import type { SensorInfo } from "@/lib/sensores";

interface SensorChartCardProps {
  sensor: SensorInfo;
  data: DatoGrafica[];
  loading?: boolean;
}

export default function SensorChartCard({ sensor, data, loading }: SensorChartCardProps) {
  const values = data.map((d) => d.value);
  const ultimo = values.length > 0 ? values[values.length - 1] : null;
  const bar = sensor.chartType === "bar";
  const color = bar ? "#FBC02D" : sensor.iconColor;

  const chartData = data.map((d) => ({
    value: d.value,
    label: d.label,
    labelTextStyle: { color: "#9CA3AF", fontSize: 9 },
  }));

  const maxValue = Math.max(sensor.maxVal ?? 10, ...values.map((value) => value * 1.2));

  return (
    <View className="bg-white rounded-3xl border border-outline-subtle p-4 overflow-hidden">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2.5">
          <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: sensor.bg }}>
            <Feather name={sensor.icon} size={16} color={sensor.iconColor} />
          </View>
          <View>
            <Text className="text-sm font-bold text-content-main">{sensor.nombre}</Text>
            <Text className="text-[11px] text-content-muted">Historial de lecturas</Text>
          </View>
        </View>
        <View className="rounded-full bg-success-subtle px-2.5 py-0.5">
          <Text className="text-success-main text-[10px] font-bold uppercase">{data.length ? "Con datos" : "Sin datos"}</Text>
        </View>
      </View>

      <View className="flex-row items-baseline gap-1 mb-3">
        <Text className="text-3xl font-bold text-content-main">
          {ultimo != null ? `${Number(ultimo).toFixed(1).replace(/\.0$/, "")}` : "—"}
        </Text>
        <Text className="text-content-muted">{sensor.unidad}</Text>
      </View>

      {loading ? (
        <Text className="text-content-muted text-center py-12 text-xs">Cargando datos...</Text>
      ) : data.length === 0 ? (
        <View className="h-28 items-center justify-center rounded-2xl bg-bg-main/60"><Text className="text-content-muted text-center text-xs">Sin datos en este rango</Text></View>
      ) : bar ? (
        <BarChart
          data={chartData}
          height={120}
          barWidth={18}
          barBorderRadius={4}
          spacing={12}
          noOfSections={4}
          maxValue={maxValue}
          initialSpacing={6}
          yAxisThickness={0}
          xAxisThickness={0}
          frontColor={color}
          yAxisTextStyle={{ color: "#9CA3AF", fontSize: 9 }}
        />
      ) : (
        <LineChart
          data={chartData}
          height={120}
          thickness={3}
          color={color}
          hideDataPoints={data.length > 1}
          dataPointsColor={color}
          areaChart
          maxValue={maxValue}
          noOfSections={4}
          startFillColor={sensor.iconColor}
          endFillColor={`${sensor.iconColor}00`}
          startOpacity={0.15}
          endOpacity={0}
          yAxisThickness={0}
          xAxisThickness={0}
          yAxisTextStyle={{ color: "#9CA3AF", fontSize: 9 }}
          initialSpacing={6}
        />
      )}
    </View>
  );
}
