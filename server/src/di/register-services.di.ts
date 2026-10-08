import type { Cradle } from '@fastify/awilix';
import { asClass, type AwilixContainer, Lifetime } from 'awilix';

import { BcryptPasswordHasher } from '../modules/accounts/infrastructure/security/bcrypt-password-hasher.security.ts';

export async function registerServices(container: AwilixContainer<Cradle>): Promise<void> {
    container.register({
        passwordHasher: asClass(BcryptPasswordHasher, { lifetime: Lifetime.SINGLETON }),
    });
}
