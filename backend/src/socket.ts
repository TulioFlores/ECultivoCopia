import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: SocketServer;

const getAllowedOrigins = () => {
    const configuredFrontendUrl = process.env.FRONTEND_URL?.trim();
    const frontendUrl = (process.env.NODE_ENV === 'production' && configuredFrontendUrl && /^(https?:\/\/)(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredFrontendUrl)
      ? 'https://ecultivo.xyz'
      : configuredFrontendUrl || (process.env.NODE_ENV === 'production' ? 'https://ecultivo.xyz' : 'http://localhost:3001')).replace(/\/$/, '');
    const origins = new Set([frontendUrl]);

    try {
        const url = new URL(frontendUrl);
        if (url.hostname.startsWith('www.')) {
            url.hostname = url.hostname.replace(/^www\./, '');
            origins.add(url.toString().replace(/\/$/, ''));
        } else if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
            url.hostname = `www.${url.hostname}`;
            origins.add(url.toString().replace(/\/$/, ''));
        }
    } catch {
        // Mantener solo FRONTEND_URL si no se puede parsear.
    }

    return Array.from(origins);
};

export const initSocket = (server: HttpServer) => {
    io = new SocketServer(server, {
        cors: {
            origin: getAllowedOrigins(),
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
