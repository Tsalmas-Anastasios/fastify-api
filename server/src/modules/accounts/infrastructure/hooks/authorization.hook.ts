import type { onRequestAsyncHookHandler } from 'fastify';

import { SESSION_COOKIE_NAME } from '../../../../plugins/external/session.plugin.ts';
import type { SessionModel } from '../../application/models/session.model.ts';
import { SessionPublicSchema } from '../shared/schemas/session.schema.ts';

export const authorizationHook: onRequestAsyncHookHandler = async (request, reply) => {
    reply.header('Cache-Control', 'no-store');
    const accountId = request.session.get('accountId');
    if (!accountId) return reply.code(401).send({ message: 'Unauthorized' });

    const account = await request.diScope.cradle.getAccountByIdUseCase.execute({ accountId });
    const session = account.ok
        ? SessionPublicSchema.safeParse({
              accountId,
              user: account.value,
              id: request.session.sessionId,
              createdAt: request.session.get('createdAt'),
          })
        : undefined;

    if (!session?.success) {
        await request.session.destroy();
        reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
        return reply.code(401).send({ message: 'Unauthorized' });
    }

    request.session.user = session.data.user;
    request.setDecorator<SessionModel>('sessionData', session.data);
};
