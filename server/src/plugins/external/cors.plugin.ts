import fastifyCors from '@fastify/cors';
import fp from 'fastify-plugin';

import { CSRF_PROTECTION_HEADER_NAME } from './csrf-protection.plugin.ts';
import { ENVIRONMENT_VARIABLES_PLUGIN_NAME } from './environment.plugin.ts';

export default fp(
    async (fastify) => {
        await fastify.register(fastifyCors, {
            origin: new URL(fastify.env.FRONTEND_URL).origin,
            credentials: true,
            methods: ['GET', 'PUT', 'POST', 'DELETE', 'OPTIONS', 'PATCH'],
            allowedHeaders: ['Content-Type', CSRF_PROTECTION_HEADER_NAME],
        });
    },
    { name: 'cors-plugin', dependencies: [ENVIRONMENT_VARIABLES_PLUGIN_NAME] }
);
