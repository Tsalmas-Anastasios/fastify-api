import type { FastifyPluginAsyncZodOpenApi, FastifyZodOpenApiSchema } from 'fastify-zod-openapi';

import { ErrorResponseSchema } from '../../../../../../schemas/error.schema.ts';
import type { SessionModel } from '../../../../application/models/session.model.ts';
import { SessionGetResponseSchema } from './session-get.schema.ts';

const sessionGetRoute: FastifyPluginAsyncZodOpenApi = async (fastify) => {
    fastify.route({
        method: 'GET',
        url: '/session',
        schema: {
            description: 'Get the current authenticated session information',
            tags: ['Sessions'],
            security: [{ sessionCookie: [] }],
            response: {
                200: SessionGetResponseSchema,
                401: ErrorResponseSchema,
                500: ErrorResponseSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            reply.header('Cache-Control', 'no-store');
            return reply.send({ session: request.getDecorator<SessionModel>('sessionData') });
        },
    });
};

export default sessionGetRoute;
