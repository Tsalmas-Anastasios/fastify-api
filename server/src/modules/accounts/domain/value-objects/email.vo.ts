import * as z from 'zod';

import { DomainError } from '../../../shared/domain/exceptions.ts';
import { ValueObject } from '../../../shared/domain/value-object.base.ts';

export class Email extends ValueObject<{ value: string }> {
    private constructor(value: string) {
        super({ value });
    }

    static from(value: string): Email {
        const email = value.trim().toLowerCase();
        if (!z.email().max(255).safeParse(email).success) {
            throw new DomainError('Invalid email');
        }
        return new Email(email);
    }

    get value(): string {
        return this.properties.value;
    }
}
