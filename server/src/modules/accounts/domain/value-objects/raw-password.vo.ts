import { DomainError } from '../../../shared/domain/exceptions.ts';
import { ValueObject } from '../../../shared/domain/value-object.base.ts';

export class RawPassword extends ValueObject<{ value: string }> {
    private constructor(value: string) {
        super({ value });
    }

    static from(value: string): RawPassword {
        if (value.length < 8 || Buffer.byteLength(value, 'utf8') > 72) {
            throw new DomainError(
                'Password must contain at least 8 characters and at most 72 bytes'
            );
        }
        return new RawPassword(value);
    }

    get value(): string {
        return this.properties.value;
    }

    public override toString(): string {
        return 'RawPassword(********)';
    }

    public toJSON(): string {
        return '********';
    }
}
