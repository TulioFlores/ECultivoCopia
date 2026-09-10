import React, { useState } from "react";
import { ScrollView, Text, View, Pressable } from "react-native";
import AppHeader from "@/components/AppHeader";
import UserInfo from "@/components/profile/UserInfo";
import DeviceIntervalControl from "@/components/profile/DeviceIntervalControl";
import ChangePasswordModal from "@/components/profile/ChangePasswordModal";
import MfaSection from "@/components/profile/MfaSection";
import Screen from "@/components/ui/Screen";
import { useAuth } from "@/lib/auth";
import { Feather } from "@expo/vector-icons";

export default function ProfileScreen() {
  const { user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const nombre = user?.nombre ?? "";
  const inicial = nombre.charAt(0).toUpperCase() || "U";

  return (
    <Screen padded={false}>
      <AppHeader />
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
        {/* Header */}
        <View className="flex-row items-center gap-4 mb-6">
          <View className="w-16 h-16 rounded-full bg-brand-main items-center justify-center">
            <Text className="text-white text-2xl font-bold">{inicial}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-2xl font-bold text-content-main">Hola {nombre}</Text>
            <Text className="text-content-muted text-sm">
              Administra tu información personal y preferencias.
            </Text>
          </View>
        </View>

        <View className="gap-5">
          <UserInfo />

          {/* Seguridad */}
          <View className="bg-white rounded-3xl border border-outline-subtle p-5">
            <Text className="text-lg font-bold text-content-main mb-3">Seguridad</Text>
            <Pressable
              className="flex-row items-center justify-between py-3 border-b border-outline-subtle"
              onPress={() => setShowPassword(true)}
            >
              <View className="flex-row items-center gap-3">
                <Feather name="key" size={18} color="#228B22" />
                <Text className="text-content-main font-medium">Cambiar contraseña</Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>
          </View>

          <MfaSection />

          <DeviceIntervalControl />
        </View>
      </ScrollView>

      <ChangePasswordModal visible={showPassword} onClose={() => setShowPassword(false)} />
    </Screen>
  );
}