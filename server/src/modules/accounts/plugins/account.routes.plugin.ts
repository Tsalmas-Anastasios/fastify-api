import type { FastifyPluginAsync } from 'fastify';

import accountAuthedRoutesPlugin from './account.authed.routes.plugin.ts';
import accountPublicRoutesPlugin from './account.public.routes.plugin.ts';

const accountsRoutesPlugin: FastifyPluginAsync = async (fastify) => {
    await fastify.register(accountPublicRoutesPlugin);
    await fastify.register(accountAuthedRoutesPlugin);
};

export default accountsRoutesPlugin;
