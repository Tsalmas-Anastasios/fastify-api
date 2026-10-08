import type { FastifyPluginAsyncZodOpenApi, FastifyZodOpenApiSchema } from 'fastify-zod-openapi';

import { SESSION_COOKIE_NAME } from '../../../../../../plugins/external/session.plugin.ts';
import { ErrorResponseSchema } from '../../../../../../schemas/error.schema.ts';
import { SessionDeleteNoContentResponseSchema } from './session-delete.schema.ts';

const sessionDeleteRoute: FastifyPluginAsyncZodOpenApi = async (fastify) => {
    fastify.route({
        method: 'DELETE',
        url: '/session',
        schema: {
            description: 'Delete the current session (logout)',
            tags: ['Sessions'],
            security: [{ sessionCookie: [], csrfToken: [] }],
            response: {
                204: SessionDeleteNoContentResponseSchema,
                401: ErrorResponseSchema,
                403: ErrorResponseSchema,
                500: ErrorResponseSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            reply.header('Cache-Control', 'no-store');
            await request.session.destroy();
            reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
            return reply.code(204).send(null);
        },
    });
};

export default sessionDeleteRoute;
