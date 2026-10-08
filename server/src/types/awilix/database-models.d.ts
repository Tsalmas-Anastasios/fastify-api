import '@fastify/awilix';

import type { AccountModel } from '../../db/models/account.sequelize.ts';

declare module '@fastify/awilix' {
    interface Cradle {
        accountModel: typeof AccountModel;
    }
}
