import '@fastify/awilix';

import type { Sequelize } from 'sequelize';

import type { AccountModel } from '../db/models/account.sequelize.ts';

declare module '@fastify/awilix' {
    interface Cradle {
        dbInstance: Sequelize;
        integrations: {
            databases: {
                data: {
                    dbInstance: Sequelize;
                    models: {
                        account: typeof AccountModel;
                    };
                };
            };
        };
    }
}
