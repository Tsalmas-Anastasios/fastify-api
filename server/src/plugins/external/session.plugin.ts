import { randomUUID } from 'node:crypto';

import Cookie from '@fastify/cookie';
import type { SessionStore } from '@fastify/session';
import { fastifySession } from '@fastify/session';
import connectPgSimple from 'connect-pg-simple';
import expressSession from 'express-session';
import type { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import PG from 'pg';

import { ENVIRONMENT_VARIABLES_PLUGIN_NAME } from './environment.plugin.ts';

export const SESSION_PLUGIN_NAME = 'session-plugin';
export const SESSION_COOKIE_NAME = 'jsicp';

export const autoConfig = {};

export interface SessionPluginOptions {
    sessionStore?: SessionStore;
}

const sessionPlugin: FastifyPluginAsync<SessionPluginOptions> = async (fastify, options) => {
    let sessionStore = options.sessionStore;
    if (!sessionStore) {
        const pool = new PG.Pool({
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
        });
        pool.on('error', (error) => fastify.log.error({ error }, 'Session database pool error'));
        const store = new (connectPgSimple(expressSession))({
            pool,
            schemaName: 'public',
            tableName: 'userSessions',
            pruneSessionInterval: 60 * 15,
            createTableIfMissing: true,
        });
        sessionStore = store as unknown as SessionStore;
        fastify.addHook('onClose', async () => {
            await store.close();
            await pool.end();
        });
    }

    const frontend = new URL(fastify.env.FRONTEND_URL);
    const backend = new URL(fastify.env.BACKEND_API_URL);
    const crossSite =
        frontend.protocol !== backend.protocol || frontend.hostname !== backend.hostname;

    await fastify.register(Cookie);
    await fastify.register(fastifySession, {
        cookieName: SESSION_COOKIE_NAME,
        secret: fastify.env.SESSION_SECRET,
        store: sessionStore,
        saveUninitialized: false,
        rolling: true,
        cookie: {
            httpOnly: true,
            secure: fastify.env.NODE_ENV === 'production' ? true : 'auto',
            path: '/',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
            sameSite: crossSite ? 'none' : 'lax',
            priority: 'high',
        },
        idGenerator: () => randomUUID(),
    });
};

export default fp(sessionPlugin, {
    name: SESSION_PLUGIN_NAME,
    dependencies: [ENVIRONMENT_VARIABLES_PLUGIN_NAME],
});
