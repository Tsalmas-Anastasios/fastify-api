import '@fastify/awilix';

import type { Sequelize } from 'sequelize';

declare module '@fastify/awilix' {
    interface Cradle {
        dbInstance: Sequelize;
    }

    interface RequestCradle {
        requestId: string;
    }
}
