import type { FastifyPluginAsync } from 'fastify';

import getCsrfTokenRoute from '../infrastructure/http/csrf/get/csrf.get.route.ts';

const securityPublicRoutesPlugin: FastifyPluginAsync = async (fastify) => {
    await fastify.register(getCsrfTokenRoute);
};

export default securityPublicRoutesPlugin;
