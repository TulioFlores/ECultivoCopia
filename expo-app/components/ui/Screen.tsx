import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { View } from "react-native";

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  className?: string;
  padded?: boolean;
}

export default function Screen({ children, scroll, className = "", padded = true }: ScreenProps) {
  return (
    <SafeAreaView className={`flex-1 bg-bg-main ${className}`}>
      <View
        className={`flex-1 ${padded ? "px-5" : ""}`}
        style={scroll ? { width: "100%" } : undefined}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}