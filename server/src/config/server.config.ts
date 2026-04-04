import { randomUUID } from 'node:crypto';

import type { FastifyServerOptions } from 'fastify';

export class ServerConfig {
    /**
     * Enables Fastify logger.
     * In this class we keep it as a boolean, as you requested.
     * Usually:
     * - true in development and production
     * - false only in very limited testing scenarios
     */
    public readonly logger: {
        level: 'info' | 'debug' | 'warn' | 'error';
        prettyPrint: boolean;
        transport: {
            target: string;
        };
    };

    /**
     * Fastify router options.
     */
    public readonly routerOptions: {
        /**
         * When true, duplicated slashes are ignored.
         * Example: `/users//123` becomes `/users/123`.
         */
        ignoreDuplicateSlashes: boolean;

        /**
         * Maximum length allowed for a single route parameter.
         * Helps protect against extremely long malformed URLs.
         */
        maxParamLength: number;
    };

    /**
     * Maximum request payload size in bytes.
     * Example below uses 10 MB.
     */
    public readonly bodyLimit: number;

    /**
     * Request timeout in milliseconds.
     * If a request takes longer than this, it can be terminated.
     */
    public readonly requestTimeout: number;

    /**
     * TCP connection timeout in milliseconds.
     */
    public readonly connectionTimeout: number;

    /**
     * Keep-alive timeout in milliseconds for HTTP/1 connections.
     */
    public readonly keepAliveTimeout: number;

    /**
     * Maximum number of requests a socket can handle before being closed.
     * `0` means unlimited.
     */
    public readonly maxRequestsPerSocket: number;

    /**
     * Trust reverse proxy headers such as X-Forwarded-For / X-Forwarded-Proto.
     * Usually:
     * - false in local development
     * - true when running behind Nginx, Traefik, a load balancer, etc.
     */
    public readonly trustProxy: boolean;

    /**
     * Disables Fastify's automatic request start/end logs.
     * Keeping this false is usually simplest.
     */
    public readonly disableRequestLogging: boolean;

    /**
     * Timeout for plugin registration/boot in milliseconds.
     */
    public readonly pluginTimeout: number;

    /**
     * When false, Fastify will not read a request id from headers
     * and will always call `genReqId`.
     */
    public readonly requestIdHeader: false;

    /**
     * The field name used in logs for the request id.
     * Default in Fastify is `reqId`, but this can be customized.
     */
    public readonly requestIdLogLabel: string;

    /**
     * Custom request id generator.
     * Here we generate a UUID for every incoming request.
     */
    public readonly genReqId: NonNullable<FastifyServerOptions['genReqId']>;

    constructor() {
        const isProduction = process.env.NODE_ENV === 'production';

        this.logger = {
            level: isProduction ? 'info' : 'debug',
            prettyPrint: true,
            transport: {
                target: 'pino-pretty',
            },
        };

        this.routerOptions = {
            ignoreDuplicateSlashes: true,
            maxParamLength: 300,
        };

        this.bodyLimit = 10 * 1024 * 1024; // 10 MB
        this.requestTimeout = isProduction ? 30_000 : 0;
        this.connectionTimeout = 0;
        this.keepAliveTimeout = 72_000;
        this.maxRequestsPerSocket = isProduction ? 1000 : 0;
        this.trustProxy = isProduction;
        this.disableRequestLogging = false;
        this.pluginTimeout = 10_000;

        // Force Fastify to always use our custom UUID generator.
        this.requestIdHeader = false;

        // This will be the key shown in logs, e.g. { requestId: '...' }
        this.requestIdLogLabel = 'requestId';

        // Generate a UUID request id for each request.
        this.genReqId = () => `request-${randomUUID()}`;
    }

    /**
     * Converts this class into the actual Fastify options object.
     */
    public toFastifyOptions(): FastifyServerOptions {
        return {
            logger: this.logger,
            routerOptions: this.routerOptions,
            bodyLimit: this.bodyLimit,
            requestTimeout: this.requestTimeout,
            connectionTimeout: this.connectionTimeout,
            keepAliveTimeout: this.keepAliveTimeout,
            maxRequestsPerSocket: this.maxRequestsPerSocket,
            trustProxy: this.trustProxy,
            disableRequestLogging: this.disableRequestLogging,
            pluginTimeout: this.pluginTimeout,
            requestIdHeader: this.requestIdHeader,
            requestIdLogLabel: this.requestIdLogLabel,
            genReqId: this.genReqId,
        };
    }
}
