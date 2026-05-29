"use client";

import { useState, useEffect, useRef } from "react";
import Navbar from "@/components/Navbar";
import NotificationCard, { NotificationType, NotificationSeverity } from "@/components/Notifications/NotificationCard";
import NotificationFilters from "@/components/Notifications/NotificationFilters";
import { getSocket } from "@/lib/socket";
import { csrfFetch } from "@/lib/csrf";
import { publishNotificationCount } from "@/utils/notificationTitle";

interface Notification {
  id: string;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  description: string;
  timestamp: string;
  createdAt: number;
  isRead: boolean;
}

const PAGE_SIZE = 10;

interface BackendNotification {
  id: string;
  tipo: NotificationType;
  severidad: "critica" | "media" | "baja" | string;
  titulo: string;
  mensaje: string;
  fecha_hora: string;
  leido: boolean;
}

interface BackendNotificationsResponse {
  datos?: BackendNotification[];
  unreadCount?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface DeviceSummary {
  id: string;
}

interface DevicesResponse {
  datos?: DeviceSummary[];
}

interface SocketNotificationPayload {
  id?: string;
  title?: string;
  message: string;
  type?: string;
}

const mapSeverity = (severidad: BackendNotification["severidad"], mensaje: string): NotificationSeverity => {
  if (severidad === 'critica') return 'critico';
  if (severidad === 'media') return 'advertencia';
  if (severidad === 'baja' && mensaje.toLowerCase().includes('ptimo')) return 'normal';
  return 'informacion';
};

const mapSocketSeverity = (type?: string): NotificationSeverity => {
  if (type === 'error') return 'critico';
  if (type === 'warning') return 'advertencia';
  if (type === 'success') return 'normal';
  return 'informacion';
};

const matchesFilter = (notification: Notification, filter: string) => {
  if (filter === "todas") return true;
  if (filter === "criticos") return notification.severity === "critico";
  if (filter === "advertencias") return notification.severity === "advertencia";
  if (filter === "informacion") {
    return ["informacion", "exito", "normal"].includes(notification.severity);
  }
  return true;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeFilter, setActiveFilter] = useState("todas");
  const [currentPage, setCurrentPage] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalNotifications, setTotalNotifications] = useState(0);
  const activeFilterRef = useRef(activeFilter);
  const currentPageRef = useRef(currentPage);

  useEffect(() => {
    activeFilterRef.current = activeFilter;
  }, [activeFilter]);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    publishNotificationCount(unreadCount);
  }, [unreadCount]);

  // 1. Obtener notificaciones persistentes de la BD
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
          days: '7',
          filter: activeFilter
        });
        const response = await fetch(`/api/notificaciones?${params.toString()}`, { 
          credentials: 'include' 
        });
        const json = await response.json() as BackendNotificationsResponse;
        
        if (response.ok && json.datos) {
          // Mapeamos el formato de la BD al formato que espera el componente
          const mapped: Notification[] = json.datos.map((n) => ({
            id: n.id,
            type: n.tipo,
            severity: mapSeverity(n.severidad, n.mensaje),
            title: n.titulo,
            description: n.mensaje,
            timestamp: new Date(n.fecha_hora).toLocaleString('es-MX', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            }),
            createdAt: new Date(n.fecha_hora).getTime(),
            isRead: n.leido
          }));
          setNotifications(mapped);
          setUnreadCount(json.unreadCount ?? 0);
          setTotalPages(json.pagination?.totalPages ?? 1);
          setTotalNotifications(json.pagination?.total ?? mapped.length);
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
        const json = await response.json() as DevicesResponse;
        if (response.ok && json.datos) {
          const socket = getSocket();
          json.datos.forEach((device) => {
            socket.emit('join-device', device.id);
          });
        }
      } catch {}
    };
    fetchDevicesAndJoin();
  }, [activeFilter, currentPage]);

  // 2. Escuchar notificaciones en tiempo real vía Socket
  useEffect(() => {
    const socket = getSocket();

    const handleNotification = (data: SocketNotificationPayload) => {
      console.log("🔔 Notificación en tiempo real:", data);
      
      const title = data.title || "Nueva Alerta";

      const newNotif: Notification = {
        id: data.id || `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type: title.includes('IA') ? 'ia' : (data.type === 'error' ? 'riego' : 'sistema'),
        severity: mapSocketSeverity(data.type),
        title,
        description: data.message,
        timestamp: "Ahora mismo",
        createdAt: Date.now(),
        isRead: false
      };

      setUnreadCount(prev => prev + 1);
      setTotalNotifications(prev => prev + 1);

      if (currentPageRef.current === 1 && matchesFilter(newNotif, activeFilterRef.current)) {
        setNotifications(prev => [newNotif, ...prev].slice(0, PAGE_SIZE));
      }
    };

    socket.on('notification', handleNotification);
    return () => { socket.off('notification', handleNotification); };
  }, []);

  const handleMarkAsRead = async (id: string) => {
    const wasUnread = notifications.some((notif) => notif.id === id && !notif.isRead);
    // Actualización optimista
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif))
    );
    if (wasUnread) setUnreadCount((prev) => Math.max(0, prev - 1));

    // Sincronizar con el servidor
    try {
      await csrfFetch(`/api/notificaciones/${id}/leido`, {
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
    setUnreadCount(0);

    // Sincronizar con el servidor
    try {
      await csrfFetch(`/api/notificaciones/marcar-todas`, {
        method: 'PATCH',
        credentials: 'include'
      });
    } catch (err) {
      console.error("Error al marcar todas como leídas en servidor:", err);
    }
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const safeCurrentPage = Math.min(currentPage, totalPages);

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
              <p className="text-sm mt-1" style={{ color: "var(--color-content-muted)" }}>
                Mostrando notificaciones de los ultimos 7 dias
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
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                {...notification}
                onMarkAsRead={handleMarkAsRead}
              />
            ))
          ) : (
            <div className="text-center py-12">
              <p style={{ color: "var(--color-content-muted)" }}>
                {totalNotifications === 0 
                  ? "Esperando nuevas notificaciones de tus plantas..." 
                  : "No hay notificaciones en esta categoría"}
              </p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={safeCurrentPage === 1}
              className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: "var(--color-surface)",
                color: "var(--color-content-main)",
                border: "1px solid var(--color-outline-subtle)"
              }}
            >
              Anterior
            </button>

            <span className="text-sm" style={{ color: "var(--color-content-muted)" }}>
              Pagina {safeCurrentPage} de {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={safeCurrentPage === totalPages}
              className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: "var(--color-surface)",
                color: "var(--color-content-main)",
                border: "1px solid var(--color-outline-subtle)"
              }}
            >
              Siguiente
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

