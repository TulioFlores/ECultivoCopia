import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

let socket: Socket;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });
    
    socket.on('connect', () => {
      console.log('🔌 Conectado al servidor de Sockets');
    });

    socket.on('disconnect', () => {
      console.log('🔌 Desconectado del servidor de Sockets');
    });
  }
  return socket;
};
