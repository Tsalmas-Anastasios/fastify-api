import type { EntityMapper } from '../../../shared/domain/entity.mapper.ts';
import { type AccountPublic, toAccountPublic } from '../../application/models/account.model.ts';
import { Account } from '../../domain/entities/account.entity.ts';
import { AccountId } from '../../domain/value-objects/account-id.vo.ts';
import { Email } from '../../domain/value-objects/email.vo.ts';
import { Name } from '../../domain/value-objects/name.vo.ts';
import { PasswordHash } from '../../domain/value-objects/password-hash.vo.ts';
import { ProfileImageUrl } from '../../domain/value-objects/profile-image-url.vo.ts';
import { Username } from '../../domain/value-objects/username.vo.ts';
import { accountDatabaseSchema, type AccountRecord } from './account-model.types.ts';

export const accountMapper: EntityMapper<Account, AccountRecord, AccountPublic> = {
    toDomain(record): Account {
        const parsed = accountDatabaseSchema.parse(record);
        return Account.from({
            id: AccountId.from(parsed.accountId),
            username: Username.from(parsed.username),
            email: Email.from(parsed.email),
            passwordHash: PasswordHash.from(parsed.password),
            firstName: Name.from(parsed.firstName),
            lastName: Name.from(parsed.lastName),
            profileImageUrl:
                parsed.profileImageUrl === null
                    ? null
                    : ProfileImageUrl.from(parsed.profileImageUrl),
            createdAt: parsed.createdAt,
            updatedAt: parsed.updatedAt,
        });
    },

    toPersistence(account): AccountRecord {
        return {
            accountId: account.id.value,
            username: account.username.value,
            email: account.email.value,
            password: account.passwordHash.value,
            firstName: account.firstName.value,
            lastName: account.lastName.value,
            profileImageUrl: account.profileImageUrl?.value ?? null,
            createdAt: account.createdAt,
            updatedAt: account.updatedAt,
        };
    },

    toResponse: toAccountPublic,
};
