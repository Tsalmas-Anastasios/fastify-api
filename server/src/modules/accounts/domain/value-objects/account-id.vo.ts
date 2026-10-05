import { randomUUID } from 'node:crypto';

import * as z from 'zod';

import { DomainError } from '../../../shared/domain/exceptions.ts';
import { ValueObject } from '../../../shared/domain/value-object.base.ts';

export class AccountId extends ValueObject<{ value: string }> {
    private constructor(value: string) {
        super({ value });
    }

    static generate(): AccountId {
        return new AccountId(randomUUID());
    }

    static from(value: string): AccountId {
        if (!AccountId.isValid(value)) throw new DomainError('Invalid account id');
        return new AccountId(value);
    }

    static isValid(value: string): boolean {
        return z.uuid().safeParse(value).success;
    }

    get value(): string {
        return this.properties.value;
    }
}
