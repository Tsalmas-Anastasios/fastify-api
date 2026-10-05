import { DomainError } from '../../../shared/domain/exceptions.ts';
import { ValueObject } from '../../../shared/domain/value-object.base.ts';

export class Username extends ValueObject<{ value: string }> {
    private constructor(value: string) {
        super({ value });
    }

    static from(value: string): Username {
        if (!/^[\w-]{3,32}$/.test(value)) {
            throw new DomainError(
                'Username must contain 3 to 32 letters, numbers, underscores or hyphens'
            );
        }
        return new Username(value);
    }

    get value(): string {
        return this.properties.value;
    }
}
