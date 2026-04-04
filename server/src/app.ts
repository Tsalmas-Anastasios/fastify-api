import { fastifyAutoload as AutoLoad } from '@fastify/autoload';
import type {
    FastifyError,
    FastifyInstance,
    FastifyPluginOptions,
    FastifyReply,
    FastifyRequest,
} from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-zod-openapi';

export async function serviceApp(fastify: FastifyInstance, options: FastifyPluginOptions) {
    // add schema validator and serializer for zod validator
    fastify.setValidatorCompiler(validatorCompiler);
    fastify.setSerializerCompiler(serializerCompiler);

    // loads all the external plugins defined in plugins/external directory
    // all these plugins should be registered first as the application plugins
    // require them and must depend on
    await fastify.register(AutoLoad, {
        dir: `${import.meta.dirname}/plugins/external`,
        matchFilter: (path) => path.endsWith('.plugin.ts'), // plugin file name must ends with .plugin.ts pattern
        options: {},
    });

    // loads all the application's plugins defined in plugins/app directory
    // all these plugins support plugins that are reused through the
    // application's environment and codebase
    await fastify.register(AutoLoad, {
        dir: `${import.meta.dirname}/plugins/app`,
        matchFilter: (path) => path.endsWith('plugin.ts'), // plugin file name must ends with .plugin.ts pattern
        options: { ...options },
    });

    // set error handler for the app here (not using the fastify's default)
    fastify.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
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

    // 404 handling for invalid url requests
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
}
