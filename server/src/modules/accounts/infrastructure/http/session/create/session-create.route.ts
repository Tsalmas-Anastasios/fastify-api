import type { FastifyPluginAsyncZodOpenApi, FastifyZodOpenApiSchema } from 'fastify-zod-openapi';

import { ErrorResponseSchema } from '../../../../../../schemas/error.schema.ts';
import {
    SessionCreateRequestSchema,
    SessionCreateSuccessResponseSchema,
    SessionCreateUnauthorizedResponseSchema,
} from './session-create.schema.ts';

const sessionCreateRoute: FastifyPluginAsyncZodOpenApi = async (fastify) => {
    fastify.route({
        method: 'POST',
        url: '/session',
        schema: {
            description: 'Create a new session (login with an email address or username)',
            tags: ['Sessions'],
            security: [{ csrfToken: [] }],
            body: SessionCreateRequestSchema,
            response: {
                200: SessionCreateSuccessResponseSchema,
                400: ErrorResponseSchema,
                401: SessionCreateUnauthorizedResponseSchema,
                403: ErrorResponseSchema,
                429: ErrorResponseSchema,
                500: ErrorResponseSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        config: { isPublic: true, rateLimit: { max: 10, timeWindow: '1 minute' } },
        handler: async (request, reply) => {
            reply.header('Cache-Control', 'no-store');
            const result = await request.diScope.cradle.sessionCreateUseCase.execute(request.body);
            if (!result.ok) {
                return reply.code(401).send({ error: true, message: 'Invalid credentials' });
            }

            // The plugin regenerates identifiers but does not remove the previous store entry.
            const previousSession = request.session;
            await previousSession.destroy();
            await previousSession.regenerate();
            request.session.accountId = result.value.user.accountId;
            request.session.user = result.value.user;
            request.session.createdAt = new Date();

            return reply.send(result.value);
        },
    });
};

export default sessionCreateRoute;
