import '@fastify/awilix';

import type { PasswordHasher } from '../../modules/accounts/domain/ports/password-hasher.port.ts';

declare module '@fastify/awilix' {
    interface Cradle {
        passwordHasher: PasswordHasher;
    }
}
