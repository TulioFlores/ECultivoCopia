"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import NotificationCard, { NotificationType, NotificationSeverity } from "@/components/Notifications/NotificationCard";
import NotificationFilters from "@/components/Notifications/NotificationFilters";

interface Notification {
  id: string;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "riego",
    severity: "critico",
    title: "La Monstera necesita riego",
    description: "La humedad del suelo ha bajado por debajo del 20%. Riega tu planta pronto.",
    timestamp: "Hace 5 minutos",
    isRead: false,
  },
  {
    id: "2",
    type: "humedad",
    severity: "advertencia",
    title: "Humedad del suelo muy alta",
    description: "La humedad del suelo del Ficus Lira está al 85%. Revisa si hay exceso de riego.",
    timestamp: "Hace 15 minutos",
    isRead: false,
  },
  {
    id: "3",
    type: "temperatura",
    severity: "critico",
    title: "Alerta de temperatura",
    description: "La temperatura de la sala es 15°C — por debajo del rango óptimo para la Sanseveria.",
    timestamp: "Hace 1 hora",
    isRead: false,
  },
  {
    id: "4",
    type: "dispositivo",
    severity: "advertencia",
    title: "Batería del dispositivo baja",
    description: "El sensor #3 (Balcón) tiene un 15% de batería. Reemplazala pronto.",
    timestamp: "Hace 2 horas",
    isRead: false,
  },
  {
    id: "5",
    type: "sistema",
    severity: "exito",
    title: "Riego completado",
    description: "La Monstera fue regada exitosamente. Se entregaron 250ml.",
    timestamp: "Hace 5 horas",
    isRead: true,
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [activeFilter, setActiveFilter] = useState("todas");

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })));
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
  };

  // Filtrar notificaciones
  const filteredNotifications = notifications.filter((notif) => {
    if (activeFilter === "todas") return true;
    if (activeFilter === "criticos") return notif.severity === "critico";
    if (activeFilter === "advertencias") return notif.severity === "advertencia";
    if (activeFilter === "informacion") return notif.severity === "informacion" || notif.severity === "exito";
    return true;
  });

  return (
    <div style={{ backgroundColor: "var(--color-bg-main)" }} className="min-h-screen">
      <Navbar activeRoute="notificaciones" />

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-1" style={{ color: "var(--color-content-main)" }}>
                Notificaciones
              </h1>
              <p style={{ color: "var(--color-content-muted)" }}>
                {unreadCount} notificacion{unreadCount !== 1 ? "es" : ""} sin leer
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-sm font-medium hover:underline"
                style={{ color: "var(--color-brand-main)" }}
              >
                Marcar todo como leído
              </button>
            )}
          </div>
        </div>

        {/* Filtros */}
        <NotificationFilters activeFilter={activeFilter} onFilterChange={handleFilterChange} unreadCount={unreadCount} />

        {/* Lista de notificaciones */}
        <div className="mt-6 space-y-4">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                {...notification}
                onMarkAsRead={handleMarkAsRead}
              />
            ))
          ) : (
            <div className="text-center py-12">
              <p style={{ color: "var(--color-content-muted)" }}>No hay notificaciones en esta categoría</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
