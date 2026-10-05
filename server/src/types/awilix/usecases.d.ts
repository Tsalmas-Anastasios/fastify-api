import '@fastify/awilix';

import type { CreateAccountUseCase } from '../../modules/accounts/application/use-cases/create-account/create-account.usecase.ts';
import type { GetAccountByIdUseCase } from '../../modules/accounts/application/use-cases/get-account-by-id/get-account-by-id.usecase.ts';

declare module '@fastify/awilix' {
    interface Cradle {
        createAccountUseCase: CreateAccountUseCase;
        getAccountByIdUseCase: GetAccountByIdUseCase;
    }
}
