import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: SocketServer;

export const initSocket = (server: HttpServer) => {
    io = new SocketServer(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3001',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    io.on('connection', (socket) => {
        console.log(`🔌 Cliente Socket.io conectado: ${socket.id}`);

        // Los clientes se unen a una sala basada en la MAC del dispositivo
        socket.on('join-device', (macAddress: string) => {
            socket.join(macAddress);
            console.log(`📱 Cliente ${socket.id} unido a la sala: ${macAddress}`);
        });

        socket.on('disconnect', () => {
            console.log(`🔌 Cliente Socket.io desconectado: ${socket.id}`);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io no ha sido inicializado');
    }
    return io;
};
