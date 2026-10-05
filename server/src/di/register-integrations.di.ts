import type { Cradle } from '@fastify/awilix';
import { asFunction, type AwilixContainer, Lifetime } from 'awilix';

import { initAccountModel } from '../db/models/account.sequelize.ts';

export async function registerIntegrations(container: AwilixContainer<Cradle>): Promise<void> {
    container.register({
        integrations: asFunction(
            ({ dbInstance }: Cradle) => ({
                databases: {
                    data: {
                        dbInstance,
                        models: { account: initAccountModel(dbInstance) },
                    },
                },
            }),
            { lifetime: Lifetime.SINGLETON }
        ),
    });
}
