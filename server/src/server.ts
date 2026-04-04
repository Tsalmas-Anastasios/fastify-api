import Fastify, { type FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

import { serviceApp } from './app.ts';
import { appConfig } from './config/index.config.ts';

export const fastifyApp: FastifyInstance = Fastify(appConfig.server.toFastifyOptions());

// start the server
export async function startServer() {
    fastifyApp.register(fp(serviceApp));

    await fastifyApp.ready();
    fastifyApp.log.info('Server is ready to accept requests');

    try {
        await fastifyApp.listen({
            port: fastifyApp.env.SERVER_PORT,
            host: fastifyApp.env.SERVER_HOST,
        });
        fastifyApp.log.info(
            `Server is running at http://${fastifyApp.env.SERVER_HOST}:${fastifyApp.env.SERVER_PORT}`
        );
    } catch (error) {
        fastifyApp.log.error(error, 'Error starting the server');
    }
}

// stop the server
export async function stopServer() {
    try {
        await fastifyApp.close();
        fastifyApp.log.info('Server stopped successfully');
    } catch (error) {
        fastifyApp.log.error(error, 'Error stopping the server');
    }
}

await startServer();
