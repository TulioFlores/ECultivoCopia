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

        // Los clientes se unen a una sala basada en el ID único del registro (dispositivo_id)
        socket.on('join-device', (dispositivoId: string) => {
            socket.join(dispositivoId);
            console.log(`📱 Cliente ${socket.id} unido a la sala de planta: ${dispositivoId}`);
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
