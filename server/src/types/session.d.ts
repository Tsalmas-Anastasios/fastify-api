import 'fastify';

declare module 'fastify' {
    interface Session {
        sessionId: string;
        createdAt: Date;
    }
}
