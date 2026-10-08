import { DomainError } from '../../../shared/domain/exceptions.ts';

export class AccountAlreadyExistsError extends DomainError {
    public readonly field: 'email' | 'username';

    constructor(field: 'email' | 'username') {
        super(`An account with this ${field} already exists`);
        this.field = field;
    }
}
