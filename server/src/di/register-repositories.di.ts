import type { Cradle } from '@fastify/awilix';
import { asClass, type AwilixContainer, Lifetime } from 'awilix';

import { SequelizeAccountsRepository } from '../modules/accounts/infrastructure/persistence/sequelize-accounts.repository.ts';

export async function registerRepositories(container: AwilixContainer<Cradle>): Promise<void> {
    container.register({
        accountsRepository: asClass(SequelizeAccountsRepository, { lifetime: Lifetime.SCOPED }),
    });
}
