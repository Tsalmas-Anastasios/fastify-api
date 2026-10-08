import type { FastifyPluginAsyncZodOpenApi, FastifyZodOpenApiSchema } from 'fastify-zod-openapi';

import { ErrorResponseSchema } from '../../../../../../../schemas/error.schema.ts';
import type { SessionModel } from '../../../../../application/models/session.model.ts';
import { AccountsMeGetResponseSchema } from './accounts-me.get.schema.ts';

const accountsMeGetRoute: FastifyPluginAsyncZodOpenApi = async (fastify) => {
    fastify.route({
        method: 'GET',
        url: '/accounts/me',
        schema: {
            description: 'Get the account associated with the current session',
            tags: ['Accounts'],
            security: [{ sessionCookie: [] }],
            response: {
                200: AccountsMeGetResponseSchema,
                401: ErrorResponseSchema,
                500: ErrorResponseSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            reply.header('Cache-Control', 'no-store');
            return reply.send(request.getDecorator<SessionModel>('sessionData').user);
        },
    });
};

export default accountsMeGetRoute;
