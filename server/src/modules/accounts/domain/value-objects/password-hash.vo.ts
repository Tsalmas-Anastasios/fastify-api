import { DomainError } from '../../../shared/domain/exceptions.ts';
import { ValueObject } from '../../../shared/domain/value-object.base.ts';

export class PasswordHash extends ValueObject<{ value: string }> {
    private constructor(value: string) {
        super({ value });
    }

    static from(value: string): PasswordHash {
        if (value.trim().length === 0) throw new DomainError('Password hash cannot be empty');
        return new PasswordHash(value);
    }

    get value(): string {
        return this.properties.value;
    }

    public override toString(): string {
        return 'PasswordHash(********)';
    }

    public toJSON(): string {
        return '********';
    }
}
