import { io, Socket } from "socket.io-client";
import { API_URL } from "@/constants/api";
import { getStoredToken } from "./auth-token";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (socket) return socket;
  socket = io(API_URL, {
    transports: ["websocket", "polling"],
    auth: async (cb) => {
      const token = await getStoredToken();
      cb({ token: token ?? undefined });
    },
    reconnection: true,
    reconnectionDelay: 1000,
    timeout: 10000,
  });
  return socket;
}

export function connectSocket(onConnected?: () => void): Socket {
  const s = getSocket();
  if (onConnected && !s.connected) {
    s.once("connect", onConnected);
  }
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}