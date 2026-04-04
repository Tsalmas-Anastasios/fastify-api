import type { FastifyHelmetOptions } from '@fastify/helmet';

export const autoConfig: FastifyHelmetOptions = {
    global: true,
    contentSecurityPolicy: true,
};

export { default } from '@fastify/helmet';
