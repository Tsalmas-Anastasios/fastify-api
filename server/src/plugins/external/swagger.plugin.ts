import { fastifySwagger } from '@fastify/swagger';
import { fastifySwaggerUi } from '@fastify/swagger-ui';
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { fastifyZodOpenApiPlugin, fastifyZodOpenApiTransformers } from 'fastify-zod-openapi';

import { CSRF_PROTECTION_HEADER_NAME } from './csrf-protection.plugin.ts';
import { SESSION_COOKIE_NAME } from './session.plugin.ts';

export const autoConfig = {};

export default fp(async (fastify: FastifyInstance) => {
    await fastify.register(fastifyZodOpenApiPlugin);

    await fastify.register(fastifySwagger, {
        openapi: {
            openapi: '3.1.0',
            info: {
                title: 'JS-ICP',
                version: '1.0.0',
            },
            components: {
                securitySchemes: {
                    sessionCookie: { type: 'apiKey', in: 'cookie', name: SESSION_COOKIE_NAME },
                    csrfToken: { type: 'apiKey', in: 'header', name: CSRF_PROTECTION_HEADER_NAME },
                },
            },
        },
        ...fastifyZodOpenApiTransformers,
    });

    fastify.get('/openapi.json', async (_request, reply) => {
        return reply.type('application/json').send(fastify.swagger());
    });

    await fastify.register(fastifySwaggerUi, {
        routePrefix: '/documentation',
    });
});
