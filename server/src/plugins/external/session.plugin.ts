import Cookie from '@fastify/cookie';
import type { SessionStore } from '@fastify/session';
import { fastifySession } from '@fastify/session';
import connectPgSimple from 'connect-pg-simple';
import expressSession from 'express-session';
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import PG from 'pg';

export const autoConfig = {};

export interface SessionPluginOptions {
    sessionStore?: SessionStore;
}

const sessionPlugin: FastifyPluginAsync<SessionPluginOptions> = async (fastify, options) => {
    fastify.register(Cookie);
    fastify.register(fastifySession, {
        cookieName: 'jsicp',
        secret: fastify.env.SESSION_SECRET,
        store:
            options.sessionStore ??
            (new (connectPgSimple(expressSession))({
                pool: new PG.Pool({
                    host: fastify.env.POSTGRES_HOST,
                    user: fastify.env.POSTGRES_USER,
                    database: fastify.env.POSTGRES_DB,
                    password: fastify.env.POSTGRES_PASSWORD,
                    port: fastify.env.POSTGRES_PORT,
                    keepAlive: true,
                    max: 10,
                    idleTimeoutMillis: 30_000,
                    connectionTimeoutMillis: 2000,
                    maxLifetimeSeconds: 60,
                }),
                schemaName: 'public',
                tableName: 'userSessions',
                pruneSessionInterval: 60 * 15,
                createTableIfMissing: true,
            }) as unknown as SessionStore),
        cookie: {
            httpOnly: false,
            secure: 'auto',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
            sameSite: 'none',
            priority: 'high',
        },
        idGenerator: (_request: FastifyRequest) => crypto.randomUUID(),
    });
};

export default fp(sessionPlugin);
