import type { FastifyPluginAsync } from 'fastify';

import monitoringPlugin from '../../modules/monitoring/infrastructure/http/monitoring.plugin.ts';

const routesPlugin: FastifyPluginAsync = async (fastify) => {
    await fastify.register(monitoringPlugin);
};

export default routesPlugin;
