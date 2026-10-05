import type { AccountsRepositoryPort } from '../../src/modules/accounts/application/ports/accounts-repository.port.ts';
import type { Account } from '../../src/modules/accounts/domain/entities/account.entity.ts';
import type { AccountId } from '../../src/modules/accounts/domain/value-objects/account-id.vo.ts';
import type { Email } from '../../src/modules/accounts/domain/value-objects/email.vo.ts';
import type { Username } from '../../src/modules/accounts/domain/value-objects/username.vo.ts';
import { EntityNotFoundError } from '../../src/modules/shared/domain/exceptions.ts';

export class InMemoryAccountsRepository implements AccountsRepositoryPort {
    public readonly accounts = new Map<string, Account>();

    public async getAll(): Promise<Account[]> {
        return [...this.accounts.values()];
    }

    public async findById(id: AccountId): Promise<Account | null> {
        return this.accounts.get(id.value) ?? null;
    }

    public async findByEmail(email: Email): Promise<Account | null> {
        return [...this.accounts.values()].find((account) => account.email.equals(email)) ?? null;
    }

    public async findByUsername(username: Username): Promise<Account | null> {
        return (
            [...this.accounts.values()].find((account) => account.username.equals(username)) ?? null
        );
    }

    public async insert(account: Account): Promise<Account> {
        this.accounts.set(account.id.value, account);
        return account;
    }

    public async update(account: Account): Promise<Account> {
        if (!this.accounts.has(account.id.value))
            throw new EntityNotFoundError('Account', account.id.value);
        return this.insert(account);
    }

    public async delete(id: AccountId): Promise<void> {
        if (!this.accounts.delete(id.value)) throw new EntityNotFoundError('Account', id.value);
    }
}
