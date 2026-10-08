import type { Cradle } from '@fastify/awilix';
import { asFunction, type AwilixContainer, Lifetime } from 'awilix';

import { createDatabase } from '../lib/connectors/database.connector.ts';

export async function registerInstances(container: AwilixContainer<Cradle>): Promise<void> {
    container.register({
        dbInstance: asFunction(createDatabase, { lifetime: Lifetime.SINGLETON }).disposer(
            (database) => database.close()
        ),
    });
}
