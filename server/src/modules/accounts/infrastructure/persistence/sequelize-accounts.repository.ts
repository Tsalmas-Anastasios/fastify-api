import { UniqueConstraintError } from 'sequelize';

import { SequelizeGenericRepository } from '../../../shared/infrastructure/persistence/sequelize-generic.repository.ts';
import type { AccountsRepositoryPort } from '../../application/ports/accounts-repository.port.ts';
import type { Account } from '../../domain/entities/account.entity.ts';
import { AccountAlreadyExistsError } from '../../domain/exceptions/account.exceptions.ts';
import type { Email } from '../../domain/value-objects/email.vo.ts';
import type { Username } from '../../domain/value-objects/username.vo.ts';
import type { AccountModel } from '../models/account.sequelize.ts';
import { accountMapper } from './account.mapper.ts';
import type { AccountRecord } from './account-model.types.ts';

export class SequelizeAccountsRepository
    extends SequelizeGenericRepository<Account, AccountRecord>
    implements AccountsRepositoryPort
{
    constructor({ accountModel }: { accountModel: typeof AccountModel }) {
        super(accountModel, accountMapper, 'accountId');
    }

    public async findByEmail(email: Email): Promise<Account | null> {
        const row = await this.model.findOne({ where: { email: email.value } });
        return row ? this.mapper.toDomain(row.get({ plain: true })) : null;
    }

    public async findByUsername(username: Username): Promise<Account | null> {
        const row = await this.model.findOne({ where: { username: username.value } });
        return row ? this.mapper.toDomain(row.get({ plain: true })) : null;
    }

    public override async insert(account: Account): Promise<Account> {
        try {
            return await super.insert(account);
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                for (const field of ['email', 'username'] as const) {
                    if (field in error.fields || error.errors.some((item) => item.path === field)) {
                        throw new AccountAlreadyExistsError(field);
                    }
                }
            }
            throw error;
        }
    }
}
