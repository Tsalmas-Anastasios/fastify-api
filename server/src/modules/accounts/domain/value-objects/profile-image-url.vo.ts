import * as z from 'zod';

import { DomainError } from '../../../shared/domain/exceptions.ts';
import { ValueObject } from '../../../shared/domain/value-object.base.ts';

export class ProfileImageUrl extends ValueObject<{ value: string }> {
    private constructor(value: string) {
        super({ value });
    }

    static from(value: string): ProfileImageUrl {
        if (
            !z
                .url({ protocol: /^https?$/ })
                .max(255)
                .safeParse(value).success
        ) {
            throw new DomainError('Invalid profile image URL');
        }
        return new ProfileImageUrl(value);
    }

    get value(): string {
        return this.properties.value;
    }
}
