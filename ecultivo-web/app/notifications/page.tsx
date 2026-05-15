"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import NotificationCard, { NotificationType, NotificationSeverity } from "@/components/Notifications/NotificationCard";
import NotificationFilters from "@/components/Notifications/NotificationFilters";
import { getSocket } from "@/lib/socket";

interface Notification {
  id: string;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeFilter, setActiveFilter] = useState("todas");
  const [userId, setUserId] = useState<string | null>(null);

  // 1. Obtener usuario y sus dispositivos
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return;
    
    const user = JSON.parse(userStr);
    setUserId(user.id);

    const fetchDevicesAndJoin = async () => {
      try {
        const response = await fetch(`/api/dispositivos/usuario/${user.id}`);
        const json = await response.json();
        
        if (response.ok && json.datos) {
          const socket = getSocket();
          json.datos.forEach((device: any) => {
            socket.emit('join-device', device.mac_address);
          });
        }
      } catch (err) {
        console.error("Error al unir a salas de dispositivos:", err);
      }
    };

    fetchDevicesAndJoin();
  }, []);

  // 2. Escuchar notificaciones en tiempo real
  useEffect(() => {
    const socket = getSocket();

    const handleNotification = (data: any) => {
      console.log("🔔 Notificación recibida:", data);
      
      const newNotif: Notification = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: data.type === 'error' ? 'riego' : 'sistema', // Mapeo simple para el diseño actual
        severity: data.type === 'error' ? 'critico' : 'advertencia',
        title: data.title,
        description: data.message,
        timestamp: "Ahora mismo",
        isRead: false
      };

      setNotifications(prev => [newNotif, ...prev]);
    };

    socket.on('notification', handleNotification);

    return () => {
      socket.off('notification', handleNotification);
    };
  }, []);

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

        <NotificationFilters activeFilter={activeFilter} onFilterChange={handleFilterChange} unreadCount={unreadCount} />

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
              <p style={{ color: "var(--color-content-muted)" }}>
                {notifications.length === 0 
                  ? "Esperando nuevas notificaciones de tus plantas..." 
                  : "No hay notificaciones en esta categoría"}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

