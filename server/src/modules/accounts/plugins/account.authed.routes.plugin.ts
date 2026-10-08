import type { FastifyPluginAsync } from 'fastify';

import { authorizationHook } from '../infrastructure/hooks/authorization.hook.ts';
import accountsMeGetRoute from '../infrastructure/http/accounts/me/get/accounts-me.get.route.ts';
import sessionDeleteRoute from '../infrastructure/http/session/delete/session-delete.route.ts';
import sessionGetRoute from '../infrastructure/http/session/get/session-get.route.ts';

const accountAuthedRoutesPlugin: FastifyPluginAsync = async (fastify) => {
    fastify.decorateRequest('sessionData', null);
    fastify.addHook('onRequest', authorizationHook);
    await fastify.register(sessionDeleteRoute);
    await fastify.register(sessionGetRoute);
    await fastify.register(accountsMeGetRoute);
};

export default accountAuthedRoutesPlugin;
