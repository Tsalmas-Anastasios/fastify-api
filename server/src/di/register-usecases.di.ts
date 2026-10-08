import type { Cradle } from '@fastify/awilix';
import { asClass, type AwilixContainer, Lifetime } from 'awilix';

import { CreateAccountHandler } from '../modules/accounts/application/use-cases/create-account/create-account.handler.ts';
import { GetAccountByIdHandler } from '../modules/accounts/application/use-cases/get-account-by-id/get-account-by-id.handler.ts';
import { SessionCreateHandler } from '../modules/accounts/application/use-cases/session/create/session-create.handler.ts';

export async function registerUseCases(container: AwilixContainer<Cradle>): Promise<void> {
    container.register({
        createAccountUseCase: asClass(CreateAccountHandler, { lifetime: Lifetime.SCOPED }),
        getAccountByIdUseCase: asClass(GetAccountByIdHandler, { lifetime: Lifetime.SCOPED }),
        sessionCreateUseCase: asClass(SessionCreateHandler, { lifetime: Lifetime.SCOPED }),
    });
}
