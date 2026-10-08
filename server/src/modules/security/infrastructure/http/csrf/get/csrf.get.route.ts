import type { FastifyPluginAsyncZodOpenApi } from 'fastify-zod-openapi';

import { CsrfTokenGetResponseSchema } from './csrf.get.schema.ts';

const getCsrfTokenRoute: FastifyPluginAsyncZodOpenApi = async (fastify) => {
    fastify.route({
        method: 'GET',
        url: '/csrf-token',
        schema: {
            description: 'Get a CSRF token for the current session',
            tags: ['Security'],
            response: { 200: CsrfTokenGetResponseSchema },
        },
        config: { isPublic: true },
        handler: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
            return reply.send({ csrfToken: reply.generateCsrf() });
        },
    });
};

export default getCsrfTokenRoute;
