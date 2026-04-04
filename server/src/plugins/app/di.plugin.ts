import { type Cradle, fastifyAwilixPlugin } from '@fastify/awilix';
import type { AwilixContainer } from 'awilix';
import { asValue, createContainer, InjectionMode } from 'awilix';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

import { registerApplicationModules } from '../../di/register-modules.di.ts';

export interface DiPluginOptions {
    overrides?: (container: AwilixContainer<Cradle>, fastify: FastifyInstance) => void;
}

const diPlugin: FastifyPluginAsync<DiPluginOptions> = async (fastify: FastifyInstance, options) => {
    const container = createContainer<Cradle>({
        injectionMode: InjectionMode.PROXY,
        strict: true,
    });

    await fastify.register(fastifyAwilixPlugin, {
        container,
        disposeOnClose: true,
        disposeOnResponse: true,
        strictBooleanEnforced: true,
    });

    fastify.addHook('onRequest', async (request) => {
        request.diScope.register({
            requestId: asValue(request.id),
        });
    });

    await registerApplicationModules(fastify.diContainer);

    options.overrides?.(fastify.diContainer, fastify);
};

export default fp(diPlugin, {
    name: 'di-plugin',
});
