import type { FastifyPluginAsyncZodOpenApi } from 'fastify-zod-openapi';

import { ErrorResponseSchema } from '../../../../../../schemas/error.schema.ts';
import { CsrfTokenGetResponseSchema } from './csrf.get.schema.ts';

const getCsrfTokenRoute: FastifyPluginAsyncZodOpenApi = async (fastify) => {
    fastify.route({
        method: 'GET',
        url: '/csrf-token',
        schema: {
            description: 'Get a CSRF token for the current session',
            tags: ['Security'],
            response: { 200: CsrfTokenGetResponseSchema, 429: ErrorResponseSchema },
        },
        config: {
            isPublic: true,
            rateLimit: { max: 10, timeWindow: '1 minute', hook: 'onRequest' },
        },
        handler: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
            return reply.send({ csrfToken: reply.generateCsrf() });
        },
    });
};

export default getCsrfTokenRoute;
