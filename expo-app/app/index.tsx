import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import Logo from "@/components/brand/Logo";
import { useAuth } from "@/lib/auth";

export default function Index() {
  const { hydrated, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (user) {
      router.replace("/(tabs)");
    } else {
      router.replace("/login");
    }
  }, [hydrated, user, router]);

  return (
    <View className="flex-1 bg-bg-main items-center justify-center">
      <Logo width={96} height={100} />
      <View className="mt-8">
        <ActivityIndicator size="large" color="#228B22" />
      </View>
    </View>
  );
}