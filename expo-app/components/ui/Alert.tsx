import React, { useEffect, useState } from "react";
import { Animated, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

type Variant = "error" | "success" | "warning" | "info";

const CONFIG: Record<Variant, { bg: string; border: string; text: string; icon: React.ComponentProps<typeof Feather>["name"]; iconColor: string }> = {
  error: { bg: "bg-red-50", border: "border-red-200", text: "text-red-700", icon: "alert-circle", iconColor: "#DC2626" },
  success: { bg: "bg-green-50", border: "border-green-200", text: "text-green-700", icon: "check-circle", iconColor: "#16A34A" },
  warning: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", icon: "alert-triangle", iconColor: "#D97706" },
  info: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", icon: "info", iconColor: "#2563EB" },
};

interface AlertProps {
  variant?: Variant;
  title?: string;
  message?: string;
}

export default function Alert({ variant = "error", title, message }: AlertProps) {
  const c = CONFIG[variant];

  return (
    <View className={`p-4 border rounded-xl flex-row items-center gap-3 ${c.bg} ${c.border}`}>
      <Feather name={c.icon} size={20} color={c.iconColor} />
      <View className="flex-1">
        {title ? <Text className={`font-bold ${c.text}`}>{title}</Text> : null}
        {message ? <Text className={`text-sm ${c.text}`}>{message}</Text> : null}
      </View>
    </View>
  );
}

export function AnimatedAlert({ message, variant = "success" }: { message: string; variant?: Variant }) {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!message) return;
    const anim = Animated.sequence([
      Animated.timing(opacity, { toValue: 0, duration: 3200, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [message, opacity]);

  if (!message) return null;
  const c = CONFIG[variant];

  return (
    <Animated.View style={{ opacity }} className={`p-3 border rounded-xl flex-row items-center gap-3 ${c.bg} ${c.border}`}>
      <Feather name={c.icon} size={18} color={c.iconColor} />
      <Text className={`text-sm font-medium flex-1 ${c.text}`}>{message}</Text>
    </Animated.View>
  );
}