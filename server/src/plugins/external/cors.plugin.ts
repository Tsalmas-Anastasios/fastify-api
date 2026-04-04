import type { FastifyCorsOptions } from '@fastify/cors';

export const autoConfig: FastifyCorsOptions = {
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'PUT', 'POST', 'DELETE'],
};

export { default } from '@fastify/cors';
