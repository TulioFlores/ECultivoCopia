import React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export default function Input({ label, error, className = "", ...props }: InputProps) {
  return (
    <View className="w-full">
      {label ? (
        <Text className="text-sm font-semibold text-content-main mb-2">{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor="#9CA3AF"
        className={`bg-white border border-outline-strong rounded-lg px-4 py-3 text-content-main ${error ? "border-error-main" : ""} ${className}`}
        {...props}
      />
      {error ? (
        <Text className="text-error-main text-xs mt-1.5">{error}</Text>
      ) : null}
    </View>
  );
}