import type { Cradle } from '@fastify/awilix';
import type { AwilixContainer } from 'awilix';

import { registerDatabaseModels } from './register-database-models.di.ts';
import { registerInstances } from './register-instances.di.ts';
import { registerIntegrations } from './register-integrations.di.ts';
import { registerRepositories } from './register-repositories.di.ts';
import { registerServices } from './register-services.di.ts';
import { registerUseCases } from './register-usecases.di.ts';

export async function registerApplicationModules(
    container: AwilixContainer<Cradle>
): Promise<void> {
    await registerInstances(container);
    await registerIntegrations(container);
    await registerDatabaseModels(container);
    await registerServices(container);
    await registerRepositories(container);
    await registerUseCases(container);
}
