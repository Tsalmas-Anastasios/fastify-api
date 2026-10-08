import type { Cradle } from '@fastify/awilix';
import { asFunction, type AwilixContainer, Lifetime } from 'awilix';

export async function registerDatabaseModels(container: AwilixContainer<Cradle>): Promise<void> {
    container.register({
        accountModel: asFunction(
            ({ integrations }: Cradle) => integrations.databases.data.models.account,
            { lifetime: Lifetime.SINGLETON }
        ),
    });
}
