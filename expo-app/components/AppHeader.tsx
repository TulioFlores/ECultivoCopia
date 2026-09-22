import React from "react";
import { Alert, Platform, Pressable, StatusBar, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Logo from "@/components/brand/Logo";
import { useAuth } from "@/lib/auth";
import { useNotifications } from "@/lib/notifications";

export default function AppHeader() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { unreadCount } = useNotifications();

  const onLogout = async () => {
    try {
    await signOut();
    router.replace("/login");
    } catch {
      Alert.alert('No se pudo cerrar sesión', 'Comprueba tu conexión para desvincular las notificaciones de este teléfono e intenta de nuevo.');
    }
  };

  return (
    <View
      className="flex-row items-center justify-between bg-white px-5 pb-3 border-b border-outline-subtle"
      style={{ paddingTop: (Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0) + 12 }}
    >
      <Pressable onPress={() => router.replace("/(tabs)")} className="flex-row items-center gap-2">
        <Logo width={34} height={36} />
        <Text className="text-xl font-bold text-content-main">ECultivo</Text>
      </Pressable>

      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={() => router.push("/(tabs)/notificaciones")}
          className="relative w-10 h-10 items-center justify-center rounded-full bg-bg-main"
          hitSlop={8}
        >
          <Feather name="bell" size={20} color="#374151" />
          {unreadCount > 0 ? (
            <View className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-error-main items-center justify-center">
              <Text className="text-white text-[10px] font-bold">{unreadCount > 9 ? "9+" : unreadCount}</Text>
            </View>
          ) : null}
        </Pressable>
        <Pressable
          onPress={() => router.push("/(tabs)/perfil")}
          className="w-10 h-10 items-center justify-center rounded-full bg-bg-main"
          hitSlop={8}
        >
          <Feather name="user" size={20} color="#374151" />
        </Pressable>
        <Pressable onPress={onLogout} className="px-2" hitSlop={8}>
          <Text className="text-error-main font-semibold text-sm">Salir</Text>
        </Pressable>
      </View>
    </View>
  );
}
