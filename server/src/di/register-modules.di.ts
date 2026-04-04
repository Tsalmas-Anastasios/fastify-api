import type { Cradle } from '@fastify/awilix';
import { asFunction, asValue, type AwilixContainer } from 'awilix';

import { initAccountModel } from '../db/models/account.sequelize.ts';
import { database } from '../lib/connectors/database.connector.ts';

export async function registerApplicationModules(
    container: AwilixContainer<Cradle>
): Promise<void> {
    container.register({
        dbInstance: asValue(database),

        integrations: asFunction(({ dbInstance }) => {
            const account = initAccountModel(dbInstance);

            return {
                databases: {
                    data: {
                        dbInstance,
                        models: {
                            account,
                        },
                    },
                },
            };
        }),
    });
}
