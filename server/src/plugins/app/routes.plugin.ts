import type { FastifyPluginAsync } from 'fastify';

import accountsRoutesPlugin from '../../modules/accounts/plugins/account.routes.plugin.ts';
import monitoringPlugin from '../../modules/monitoring/infrastructure/http/monitoring.plugin.ts';
import securityPublicRoutesPlugin from '../../modules/security/plugins/security.public.routes.plugin.ts';

const routesPlugin: FastifyPluginAsync = async (fastify) => {
    await fastify.register(monitoringPlugin);
    await fastify.register(securityPublicRoutesPlugin);
    await fastify.register(accountsRoutesPlugin);
};

export default routesPlugin;
