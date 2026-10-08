import type { RateLimitPluginOptions } from '@fastify/rate-limit';

export const autoConfig: RateLimitPluginOptions = { global: false };
export { default } from '@fastify/rate-limit';
