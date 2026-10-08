import { fastifyAutoload as AutoLoad } from '@fastify/autoload';
import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-zod-openapi';

import type { DiPluginOptions } from './plugins/app/di.plugin.ts';
import routesPlugin from './plugins/app/routes.plugin.ts';
import type { SessionPluginOptions } from './plugins/external/session.plugin.ts';

export interface ServiceAppOptions extends DiPluginOptions, SessionPluginOptions {}

const CSRF_ERROR_CODES = new Set(['FST_CSRF_INVALID_TOKEN', 'FST_CSRF_MISSING_SECRET']);

export async function serviceApp(fastify: FastifyInstance, options: ServiceAppOptions) {
    // add schema validator and serializer for zod validator
    fastify.setValidatorCompiler(validatorCompiler);
    fastify.setSerializerCompiler(serializerCompiler);

    // Install handlers before creating child plugin contexts so every route inherits them.
    fastify.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
        if (CSRF_ERROR_CODES.has(error.code)) {
            request.log.warn({ code: error.code }, 'Invalid or missing CSRF token');
            return reply.code(403).send({ message: 'Invalid or missing CSRF token' });
        }
        let message = 'Unhandled error';
        if (error.statusCode && error.statusCode < 500) message = error.message;

        fastify.log.error(
            {
                error,
                request: {
                    method: request.method,
                    url: request.url,
                    query: request.query,
                    params: request.params,
                },
            },
            message
        );

        reply.code(error?.statusCode ?? 500);
        return { message };
    });

    fastify.setNotFoundHandler((request: FastifyRequest, reply: FastifyReply) => {
        request.log.warn(
            {
                request: {
                    method: request.method,
                    url: request.url,
                    query: request.query,
                    params: request.params,
                },
            },
            'Resource not found'
        );

        reply.code(404);
        return { message: 'Not found' };
    });

    // loads all the external plugins defined in plugins/external directory
    // all these plugins should be registered first as the application plugins
    // require them and must depend on
    await fastify.register(AutoLoad, {
        dir: `${import.meta.dirname}/plugins/external`,
        matchFilter: (path) => path.endsWith('.plugin.ts'), // plugin file name must ends with .plugin.ts pattern
        options: { sessionStore: options.sessionStore },
    });

    // loads all the application's plugins defined in plugins/app directory
    // all these plugins support plugins that are reused through the
    // application's environment and codebase
    await fastify.register(AutoLoad, {
        dir: `${import.meta.dirname}/plugins/app`,
        matchFilter: (path) => path.endsWith('plugin.ts'), // plugin file name must ends with .plugin.ts pattern
        ignorePattern: /routes\.plugin\.ts$/,
        options: { ...options },
    });

    // Module plugins declare their routes explicitly, after infrastructure and DI are ready.
    await fastify.register(routesPlugin);
}
