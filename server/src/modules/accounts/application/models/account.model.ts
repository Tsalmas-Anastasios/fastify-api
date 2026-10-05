import type { Account } from '../../domain/entities/account.entity.ts';

export interface AccountCreation {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
}

export interface RegistrationData extends AccountCreation {
    confirmPassword: string;
}

export interface AccountPublic extends Omit<AccountCreation, 'password'> {
    accountId: string;
    createdAt: Date;
    updatedAt: Date;
}

export function toAccountPublic(account: Account): AccountPublic {
    return {
        accountId: account.id.value,
        username: account.username.value,
        email: account.email.value,
        firstName: account.firstName.value,
        lastName: account.lastName.value,
        profileImageUrl: account.profileImageUrl?.value,
        createdAt: account.createdAt,
        updatedAt: account.updatedAt,
    };
}
