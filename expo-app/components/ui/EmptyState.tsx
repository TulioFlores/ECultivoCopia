import React from "react";
import { Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

interface EmptyStateProps {
  icon: React.ComponentProps<typeof Feather>["name"];
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export default function EmptyState({ icon, title, subtitle, children }: EmptyStateProps) {
  return (
    <View className="items-center justify-center py-12 px-6">
      <View className="w-16 h-16 rounded-2xl bg-brand-subtle items-center justify-center mb-4">
        <Feather name={icon} size={30} color="#228B22" />
      </View>
      <Text className="text-content-main font-bold text-base text-center">{title}</Text>
      {subtitle ? (
        <Text className="text-content-muted text-sm text-center mt-2 leading-5">{subtitle}</Text>
      ) : null}
      {children ? <View className="mt-6 w-full max-w-xs">{children}</View> : null}
    </View>
  );
}