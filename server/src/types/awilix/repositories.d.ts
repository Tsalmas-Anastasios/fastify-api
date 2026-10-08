import '@fastify/awilix';

import type { AccountsRepositoryPort } from '../../modules/accounts/application/ports/accounts-repository.port.ts';

declare module '@fastify/awilix' {
    interface Cradle {
        accountsRepository: AccountsRepositoryPort;
    }
}
