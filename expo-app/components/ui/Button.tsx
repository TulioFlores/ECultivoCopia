import React from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
} from "react-native";

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "outline" | "danger" | "ghost";
  isLoading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  className?: string;
  style?: object;
}

export default function Button({
  title,
  onPress,
  variant = "primary",
  isLoading = false,
  loadingText,
  disabled,
  className = "",
  style,
}: ButtonProps) {
  const base =
    "w-full py-3 px-4 rounded-lg font-semibold flex-row items-center justify-center gap-2 active:opacity-80";
  const variants: Record<string, string> = {
    primary: "bg-brand-main",
    outline: "border border-outline-strong bg-white",
    danger: "bg-error-main",
    ghost: "bg-transparent",
  };
  const textVariants: Record<string, string> = {
    primary: "text-white",
    outline: "text-content-main",
    danger: "text-white",
    ghost: "text-brand-main",
  };

  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={style}
      className={`${base} ${variants[variant]} ${className} ${isDisabled ? "opacity-50" : ""}`}
    >
      {isLoading ? (
        <>
          <ActivityIndicator size="small" color={variant === "outline" || variant === "ghost" ? "#228B22" : "#fff"} />
          <Text className={`font-semibold ${textVariants[variant]}`}>
            {loadingText ?? title}
          </Text>
        </>
      ) : (
        <Text className={`font-semibold ${textVariants[variant]}`}>{title}</Text>
      )}
    </Pressable>
  );
}