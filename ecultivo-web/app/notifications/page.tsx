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

  // 1. Obtener notificaciones persistentes de la BD
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch('/api/notificaciones', { 
          credentials: 'include' 
        });
        const json = await response.json();
        
        if (response.ok && json.datos) {
          // Mapeamos el formato de la BD al formato que espera el componente
          const mapped = json.datos.map((n: any) => ({
            id: n.id,
            type: n.tipo as any,
            severity: n.severidad === 'critica' ? 'critico' : (n.severidad === 'media' ? 'advertencia' : (n.severidad === 'baja' && n.mensaje.includes('óptimo') ? 'normal' : 'informacion')),
            title: n.titulo,
            description: n.mensaje,
            timestamp: new Date(n.fecha_hora).toLocaleString('es-MX', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            }),
            isRead: n.leido
          }));
          setNotifications(mapped);
        }
      } catch (err) {
        console.error("Error cargando notificaciones persistentes:", err);
      }
    };

    fetchNotifications();

    // También necesitamos unirnos a las salas para notificaciones en tiempo real
    const fetchDevicesAndJoin = async () => {
      try {
        const response = await fetch(`/api/dispositivos`);
        const json = await response.json();
        if (response.ok && json.datos) {
          const socket = getSocket();
          json.datos.forEach((device: any) => {
            socket.emit('join-device', device.id);
          });
        }
      } catch (err) {}
    };
    fetchDevicesAndJoin();
  }, []);

  // 2. Escuchar notificaciones en tiempo real vía Socket
  useEffect(() => {
    const socket = getSocket();

    const handleNotification = (data: any) => {
      console.log("🔔 Notificación en tiempo real:", data);
      
      const newNotif: Notification = {
        id: data.id || `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type: data.title.includes('IA') ? 'ia' : (data.type === 'error' ? 'riego' : 'sistema'),
        severity: data.type === 'error' ? 'critico' : (data.type === 'warning' ? 'advertencia' : (data.type === 'success' ? 'normal' : 'informacion')),
        title: data.title || "Nueva Alerta",
        description: data.message,
        timestamp: "Ahora mismo",
        isRead: false
      };

      setNotifications(prev => [newNotif, ...prev]);
    };

    socket.on('notification', handleNotification);
    return () => { socket.off('notification', handleNotification); };
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = async (id: string) => {
    // Actualización optimista
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif))
    );

    // Sincronizar con el servidor
    try {
      await fetch(`/api/notificaciones/${id}/leido`, {
        method: 'PATCH',
        credentials: 'include'
      });
    } catch (err) {
      console.error("Error al marcar como leída en servidor:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    // Actualización optimista
    setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })));

    // Sincronizar con el servidor
    try {
      await fetch(`/api/notificaciones/marcar-todas`, {
        method: 'PATCH',
        credentials: 'include'
      });
    } catch (err) {
      console.error("Error al marcar todas como leídas en servidor:", err);
    }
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
      <Navbar activeRoute="notificaciones" unreadCount={unreadCount} />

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

