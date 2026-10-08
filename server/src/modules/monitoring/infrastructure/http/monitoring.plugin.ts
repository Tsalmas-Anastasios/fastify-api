import type { FastifyPluginAsync } from 'fastify';

import healthRoute from './health/health.route.ts';

const monitoringPlugin: FastifyPluginAsync = async (fastify) => {
    await fastify.register(healthRoute);
};

export default monitoringPlugin;
