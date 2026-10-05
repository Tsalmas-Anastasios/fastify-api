import { compare, hash } from 'bcrypt';

import type { PasswordHasher } from '../../domain/ports/password-hasher.port.ts';

export class BcryptPasswordHasher implements PasswordHasher {
    public hash(password: string): Promise<string> {
        return hash(password, 12);
    }

    public compare(password: string, passwordHash: string): Promise<boolean> {
        return compare(password, passwordHash);
    }
}
