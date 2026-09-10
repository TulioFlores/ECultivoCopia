import React from "react";
import { ActivityIndicator, Text, View } from "react-native";

interface SpinnerProps {
  message?: string;
  color?: string;
}

export default function Spinner({ message = "Cargando...", color = "#228B22" }: SpinnerProps) {
  return (
    <View className="flex-1 items-center justify-center py-10">
      <ActivityIndicator size="large" color={color} />
      <Text className="text-content-muted mt-4 text-sm">{message}</Text>
    </View>
  );
}