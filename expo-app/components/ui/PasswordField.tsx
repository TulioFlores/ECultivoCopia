import React, { useState } from "react";
import { Text, TextInput, TextInputProps, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";

interface PasswordFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  onShowPasswordChange?: (show: boolean) => void;
}

export default function PasswordField({
  label,
  error,
  onShowPasswordChange,
  className = "",
  ...props
}: PasswordFieldProps) {
  const [show, setShow] = useState(false);

  const toggle = () => {
    const next = !show;
    setShow(next);
    onShowPasswordChange?.(next);
  };

  return (
    <View className="w-full">
      {label ? (
        <Text className="text-sm font-semibold text-content-main mb-2">{label}</Text>
      ) : null}
      <View className="relative">
        <TextInput
          placeholderTextColor="#9CA3AF"
          secureTextEntry={!show}
          className={`pr-12 bg-white border border-outline-strong rounded-lg px-4 py-3 text-content-main ${error ? "border-error-main" : ""} ${className}`}
          {...props}
        />
        <Pressable
          onPress={toggle}
          hitSlop={8}
          className="absolute right-4 top-0 bottom-0 justify-center"
        >
          <Feather name={show ? "eye" : "eye-off"} size={20} color="#4B5563" />
        </Pressable>
      </View>
      {error ? (
        <Text className="text-error-main text-xs mt-1.5">{error}</Text>
      ) : null}
    </View>
  );
}