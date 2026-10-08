import type Entity from '../../../shared/domain/entity.base.ts';
import type { PasswordHasher } from '../ports/password-hasher.port.ts';
import { AccountId } from '../value-objects/account-id.vo.ts';
import type { Email } from '../value-objects/email.vo.ts';
import type { Name } from '../value-objects/name.vo.ts';
import type { PasswordHash } from '../value-objects/password-hash.vo.ts';
import type { ProfileImageUrl } from '../value-objects/profile-image-url.vo.ts';
import type { RawPassword } from '../value-objects/raw-password.vo.ts';
import type { Username } from '../value-objects/username.vo.ts';

export interface AccountProperties {
    id: AccountId;
    username: Username;
    email: Email;
    passwordHash: PasswordHash;
    firstName: Name;
    lastName: Name;
    profileImageUrl: ProfileImageUrl | null;
    createdAt: Date;
    updatedAt: Date;
}

export class Account implements Entity {
    private readonly properties: AccountProperties;

    private constructor(properties: AccountProperties) {
        this.properties = {
            ...properties,
            createdAt: new Date(properties.createdAt),
            updatedAt: new Date(properties.updatedAt),
        };
    }

    static create(properties: Omit<AccountProperties, 'id' | 'createdAt' | 'updatedAt'>): Account {
        const now = new Date();
        return new Account({
            ...properties,
            id: AccountId.generate(),
            createdAt: now,
            updatedAt: now,
        });
    }

    static from(properties: AccountProperties): Account {
        return new Account(properties);
    }

    get id(): AccountId {
        return this.properties.id;
    }

    get username(): Username {
        return this.properties.username;
    }

    get email(): Email {
        return this.properties.email;
    }

    get passwordHash(): PasswordHash {
        return this.properties.passwordHash;
    }

    get firstName(): Name {
        return this.properties.firstName;
    }

    get lastName(): Name {
        return this.properties.lastName;
    }

    get profileImageUrl(): ProfileImageUrl | null {
        return this.properties.profileImageUrl;
    }

    get createdAt(): Date {
        return new Date(this.properties.createdAt);
    }

    get updatedAt(): Date {
        return new Date(this.properties.updatedAt);
    }

    public updateProfile(
        properties: Pick<AccountProperties, 'firstName' | 'lastName' | 'profileImageUrl'>
    ): void {
        this.properties.firstName = properties.firstName;
        this.properties.lastName = properties.lastName;
        this.properties.profileImageUrl = properties.profileImageUrl;
        this.properties.updatedAt = new Date();
    }

    public verifyPassword(password: RawPassword, hasher: PasswordHasher): Promise<boolean> {
        return hasher.compare(password.value, this.passwordHash.value);
    }
}
