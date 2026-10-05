import type { RepositoryPort } from '../../../shared/domain/repository.port.ts';
import type { Account } from '../../domain/entities/account.entity.ts';
import type { Email } from '../../domain/value-objects/email.vo.ts';
import type { Username } from '../../domain/value-objects/username.vo.ts';

export interface AccountsRepositoryPort extends RepositoryPort<Account> {
    findByEmail(email: Email): Promise<Account | null>;
    findByUsername(username: Username): Promise<Account | null>;
}
