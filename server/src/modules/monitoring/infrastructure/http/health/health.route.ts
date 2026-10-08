import type { FastifyPluginAsyncZodOpenApi, FastifyZodOpenApiSchema } from 'fastify-zod-openapi';

import { HealthResponseSchema } from './health.get.schema.ts';

const healthRoute: FastifyPluginAsyncZodOpenApi = async (fastify) => {
    fastify.route({
        method: 'GET',
        url: '/health',
        schema: {
            description: 'Health check endpoint',
            tags: ['System'],
            response: {
                200: HealthResponseSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        config: {
            isPublic: true,
        },
        handler: async (_request, _reply) => {
            return { ok: true as const };
        },
    });
};

export default healthRoute;
