import { fastifyCsrfProtection } from '@fastify/csrf-protection';
import type { onRequestHookHandler } from 'fastify';
import fp from 'fastify-plugin';

import { SESSION_PLUGIN_NAME } from './session.plugin.ts';

export const CSRF_PROTECTION_HEADER_NAME = 'x-csrf-token';
const SAFE_HTTP_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const csrfProtectionHook: onRequestHookHandler = (request, reply, done) => {
    if (SAFE_HTTP_METHODS.has(request.method.toUpperCase())) {
        done();
        return;
    }
    request.server.csrfProtection(request, reply, done);
};

export default fp(
    async (fastify) => {
        await fastify.register(fastifyCsrfProtection, {
            sessionPlugin: '@fastify/session',
            getToken: (request) => {
                const token = request.headers[CSRF_PROTECTION_HEADER_NAME];
                return typeof token === 'string' ? token : undefined;
            },
        });
        fastify.addHook('onRequest', csrfProtectionHook);
    },
    { name: 'csrf-protection-plugin', dependencies: [SESSION_PLUGIN_NAME] }
);
