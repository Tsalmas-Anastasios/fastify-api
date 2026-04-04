// handles the total traffic inside the server and throws a 503
// if the traffic exceeds the processing, load and stress thresholds

import type { FastifyUnderPressureOptions } from '@fastify/under-pressure';

export const autoConfig: FastifyUnderPressureOptions = {
    maxEventLoopDelay: 1000,
    maxHeapUsedBytes: 1_000_000_000,
    maxRssBytes: 1_000_000_000,
    maxEventLoopUtilization: 0.98,
};

export { default } from '@fastify/under-pressure';
