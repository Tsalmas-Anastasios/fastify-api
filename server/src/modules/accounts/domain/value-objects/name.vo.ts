import { DomainError } from '../../../shared/domain/exceptions.ts';
import { ValueObject } from '../../../shared/domain/value-object.base.ts';

export class Name extends ValueObject<{ value: string }> {
    private constructor(value: string) {
        super({ value });
    }

    static from(value: string): Name {
        const name = value.trim();
        if (name.length === 0 || name.length > 255) {
            throw new DomainError('Name must contain 1 to 255 characters');
        }
        return new Name(name);
    }

    get value(): string {
        return this.properties.value;
    }
}
