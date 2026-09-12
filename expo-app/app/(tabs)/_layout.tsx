import React, { useEffect } from "react";
import { Tabs, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useNotifications } from "@/lib/notifications";
import * as api from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function TabsLayout() {
  const { unreadCount, setUnreadCount } = useNotifications();
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    api
      .listarNotificaciones(1, 1, 7, "todas")
      .then((res) => setUnreadCount(res.unreadCount ?? 0))
      .catch(() => {});
  }, [user, setUnreadCount]);

  // Si no hay sesión, regresar al login
  useEffect(() => {
    if (!user) router.replace("/login");
  }, [user, router]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // La navegación visible de la app vive en AppHeader.
        // Ocultamos la barra inferior para evitar tener dos navbars.
        tabBarStyle: { display: "none" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color, size }) => <Feather name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notificaciones"
        options={{
          title: "Alertas",
          tabBarIcon: ({ color, size }) => <Feather name="bell" size={size} color={color} />,
          tabBarBadge: unreadCount > 0 ? (unreadCount > 9 ? "9+" : unreadCount) : undefined,
          tabBarBadgeStyle: { backgroundColor: "#D32F2F" },
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, size }) => <Feather name="user" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
