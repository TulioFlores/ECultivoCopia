import React, { useCallback, useEffect, useState, useTransition } from "react";
import { Text, View, ScrollView, Pressable } from "react-native";
import AppHeader from "@/components/AppHeader";
import NotificationCard from "@/components/notifications/NotificationCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { useNotifications } from "@/lib/notifications";
import { useAuth } from "@/lib/auth";
import type { BackendNotification, Notificacion, NotificacionSocket } from "@/lib/types";
import { mapNotificacion } from "@/lib/utils";
import * as api from "@/lib/api";

type Filtro = "todas" | "criticos" | "advertencias" | "informacion" | "no-leidas";

const FILTROS: { key: Filtro; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "criticos", label: "Críticos" },
  { key: "advertencias", label: "Advertencias" },
  { key: "informacion", label: "Información" },
  { key: "no-leidas", label: "No leídas" },
];

export default function NotificationsScreen() {
  const { user } = useAuth();
  const { setUnreadCount, registerNotificationHandler } = useNotifications();

  const [items, setItems] = useState<Notificacion[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [, startTransition] = useTransition();

  const load = useCallback(
    async (pagina = page, f = filtro) => {
      try {
        const res = await api.listarNotificaciones(pagina, 10, 7, f);
        setItems(Array.from(new Map(res.datos.map((n) => [n.id, mapNotificacion(n)])).values()));
        setTotalPages(res.pagination.totalPages);
        setTotal(res.pagination.total);
        setUnreadCount(res.unreadCount ?? 0);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [page, filtro, setUnreadCount]
  );

  useEffect(() => {
    if (user) {
      startTransition(() => {
        setPage(1);
        load(1, filtro);
      });
    }
  }, [user, filtro, load, startTransition]);

  // Notificaciones en tiempo real
  useEffect(() => {
    // El proveedor ya escucha el socket y distribuye cada evento a la pantalla.
    const off = registerNotificationHandler(onSocketNotification);
    return () => {
      off();
    };

    function onSocketNotification(n: NotificacionSocket) {
      const fake: BackendNotification = {
        id: n.id ?? `live-${Date.now()}`,
        tipo: n.type ?? "sistema",
        severidad: n.type === "error" ? "critica" : n.type === "warning" ? "media" : n.type === "success" ? "baja" : "baja",
        titulo: n.title ?? "Notificación",
        mensaje: n.message,
        fecha_hora: n.timestamp ?? new Date().toISOString(),
        leido: false,
      };
      setItems((prev) => prev.some((item) => item.id === fake.id)
        ? prev
        : [mapNotificacion(fake), ...prev]);
      setTotal((t) => t + 1);
    }
  }, [registerNotificationHandler]);

  const handleMarkRead = async (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, leido: true } : i)));
    try {
      await api.marcarLeida(id);
      const unread = items.filter((i) => !i.leido).length - 1;
      if (unread === 0) setUnreadCount(0);
    } catch {
      // rollback
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, leido: false } : i)));
    }
  };

  const handleMarkAll = async () => {
    setItems((prev) => prev.map((i) => ({ ...i, leido: true })));
    setUnreadCount(0);
    try {
      await api.marcarTodasLeidas();
    } catch {
      // revertir no necesario
    }
  };

  const unread = items.filter((i) => !i.leido).length;

  return (
    <View className="flex-1 bg-bg-main">
      <AppHeader />
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
        <View className="items-start gap-2 mb-4">
          <Text className="text-2xl font-bold text-content-main">Notificaciones</Text>
          {unread > 0 ? (
            <Pressable accessibilityRole="button" onPress={handleMarkAll} className="self-start max-w-full rounded-xl bg-brand-subtle px-3 py-3">
              <Text className="text-brand-main font-semibold text-sm shrink">Marcar todo como leído</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Filtros */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <View className="flex-row gap-2">
            {FILTROS.map((f) => (
              <Pressable
                key={f.key}
                onPress={() => setFiltro(f.key)}
                className={`px-4 py-2 rounded-full border ${
                  filtro === f.key
                    ? "bg-brand-main border-brand-main"
                    : "bg-white border-outline-strong"
                }`}
              >
                <Text className={`text-sm font-medium ${filtro === f.key ? "text-white" : "text-content-main"}`}>
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {loading ? (
          <Text className="text-center text-content-muted mt-10">Cargando...</Text>
        ) : items.length === 0 ? (
          <EmptyState
            icon="bell-off"
            title="Sin notificaciones"
            subtitle="Mostrando notificaciones de los últimos 7 días."
          />
        ) : (
          <View className="gap-3">
            {items.map((n) => (
              <NotificationCard key={n.id} notification={n} onMarkRead={handleMarkRead} />
            ))}
          </View>
        )}

        <Text className="text-content-muted text-xs text-center mt-4">
          {total} resultado{total === 1 ? "" : "s"} · Mostrando notificaciones de los últimos 7 días
        </Text>

        {totalPages > 1 ? (
          <View className="flex-row justify-center gap-4 mt-4">
            <Button
              title="Anterior"
              variant="outline"
              className="w-auto px-5 py-2"
              disabled={page <= 1}
              onPress={() => {
                const np = page - 1;
                setPage(np);
                load(np, filtro);
              }}
            />
            <Text className="self-center text-content-muted">Pág. {page}/{totalPages}</Text>
            <Button
              title="Siguiente"
              variant="outline"
              className="w-auto px-5 py-2"
              disabled={page >= totalPages}
              onPress={() => {
                const np = page + 1;
                setPage(np);
                load(np, filtro);
              }}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
