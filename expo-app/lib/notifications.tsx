import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import * as api from "./api";
import { connectSocket } from "./socket";
import type { PlantData, NotificacionSocket } from "./types";

interface NotificationsContextValue {
  unreadCount: number;
  setUnreadCount: (n: number) => void;
  joinDevices: (plants: PlantData[]) => void;
  registerNotificationHandler: (
    handler: (n: NotificacionSocket) => void
  ) => () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [unreadCount, setUnreadCountState] = useState(0);
  const [plants, setPlants] = useState<PlantData[]>([]);
  const handlersRef = React.useRef<Array<(n: NotificacionSocket) => void>>([]);

  const setUnreadCount = useCallback((n: number) => setUnreadCountState(n), []);

  const registerNotificationHandler = useCallback(
    (handler: (n: NotificacionSocket) => void) => {
      handlersRef.current.push(handler);
      return () => {
        handlersRef.current = handlersRef.current.filter((h) => h !== handler);
      };
    },
    []
  );

  // Conectar socket y escuchar notificaciones en tiempo real
  useEffect(() => {
    const socket = connectSocket();
    const onNotification = (n: NotificacionSocket) => {
      setUnreadCountState((c) => c + 1);
      handlersRef.current.forEach((h) => h(n));
    };
    socket.on("notification", onNotification);
    return () => {
      socket.off("notification", onNotification);
    };
  }, []);

  const joinDevices = useCallback((newPlants: PlantData[]) => {
    setPlants(newPlants);
    const socket = connectSocket();
    newPlants.forEach((p) => socket.emit("join-device", p.id));
  }, []);

  // Refrescar el conteo no leídas desde el servidor cuando cambian las plantas
  useEffect(() => {
    const socket = connectSocket();
    plants.forEach((p) => socket.emit("join-device", p.id));
  }, [plants]);

  const value = useMemo(
    () => ({ unreadCount, setUnreadCount, joinDevices, registerNotificationHandler }),
    [unreadCount, setUnreadCount, joinDevices, registerNotificationHandler]
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications debe usarse dentro de <NotificationsProvider>");
  return ctx;
}