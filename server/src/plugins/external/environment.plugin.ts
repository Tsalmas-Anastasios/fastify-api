import fastifyEnv from '@fastify/env';
import fp from 'fastify-plugin';

export const ENVIRONMENT_VARIABLES_PLUGIN_NAME = 'environment-plugin';

declare module 'fastify' {
    export interface FastifyInstance {
        env: {
            NODE_ENV: string;
            APPLICATION_NAME: string;
            APPLICATION_PROVIDER: string;
            HOME_PAGE_URL: string;
            FRONTEND_URL: string;

            SERVER_PORT: number;
            SERVER_HOST: string;
            BACKEND_URL: string;
            BACKEND_API_URL: string;

            POSTGRES_HOST: string;
            POSTGRES_PORT: number;
            POSTGRES_USER: string;
            POSTGRES_PASSWORD: string;
            POSTGRES_DB: string;
            DB_DIALECT: string;
            DB_MIGRATION_STORAGE: string;
            DB_MIGRATION_STORAGE_TABLE_NAME: string;
            DB_SEEDER_STORAGE: string;
            DB_SEEDER_STORAGE_TABLE_NAME: string;

            SESSION_SECRET: string;
        };
    }
}

const validationSchema = {
    type: 'object',
    required: [
        'NODE_ENV',
        'APPLICATION_NAME',
        'APPLICATION_PROVIDER',
        'HOME_PAGE_URL',

        'SERVER_PORT',
        'SERVER_HOST',
        'BACKEND_URL',
        'BACKEND_API_URL',

        'POSTGRES_HOST',
        'POSTGRES_PORT',
        'POSTGRES_USER',
        'POSTGRES_PASSWORD',
        'POSTGRES_DB',
        'DB_DIALECT',
        'DB_MIGRATION_STORAGE',
        'DB_MIGRATION_STORAGE_TABLE_NAME',
        'DB_SEEDER_STORAGE',
        'DB_SEEDER_STORAGE_TABLE_NAME',

        'SESSION_SECRET',
    ],
    properties: {
        NODE_ENV: { type: 'string', enum: ['development', 'production', 'test'] },
        APPLICATION_NAME: { type: 'string' },
        APPLICATION_PROVIDER: { type: 'string' },
        HOME_PAGE_URL: { type: 'string' },
        FRONTEND_URL: { type: 'string', default: 'http://localhost:3000' },

        SERVER_PORT: { type: 'number' },
        SERVER_HOST: { type: 'string' },
        BACKEND_URL: { type: 'string' },
        BACKEND_API_URL: { type: 'string' },

        POSTGRES_HOST: { type: 'string' },
        POSTGRES_PORT: { type: 'number' },
        POSTGRES_USER: { type: 'string' },
        POSTGRES_PASSWORD: { type: 'string' },
        POSTGRES_DB: { type: 'string' },
        DB_DIALECT: { type: 'string' },
        DB_MIGRATION_STORAGE: { type: 'string' },
        DB_MIGRATION_STORAGE_TABLE_NAME: { type: 'string' },
        DB_SEEDER_STORAGE: { type: 'string' },
        DB_SEEDER_STORAGE_TABLE_NAME: { type: 'string' },

        SESSION_SECRET: { type: 'string', minLength: 32 },
    },
};

export const autoConfig = {
    // decorate Fastify instance with 'env' key
    confKey: 'env',

    schema: validationSchema, // validation schema here

    dotenv: true, // load .env file (if exists)

    data: process.env, // use process.env as source of configuration
};

export default fp(
    async (fastify) => {
        await fastify.register(fastifyEnv, autoConfig);
    },
    { name: ENVIRONMENT_VARIABLES_PLUGIN_NAME }
);
