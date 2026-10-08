import type { FastifyPluginAsync } from 'fastify';

import sessionCreateRoute from '../infrastructure/http/session/create/session-create.route.ts';

const accountPublicRoutesPlugin: FastifyPluginAsync = async (fastify) => {
    await fastify.register(sessionCreateRoute);
};

export default accountPublicRoutesPlugin;
