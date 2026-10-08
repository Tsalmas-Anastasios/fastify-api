import { randomUUID } from 'node:crypto';
import type { TestContext } from 'node:test';

import type { SessionStore } from '@fastify/session';
import { asValue } from 'awilix';
import Fastify, { type Session } from 'fastify';
import fp from 'fastify-plugin';

import { serviceApp } from '../../src/app.ts';
import type { AccountsRepositoryPort } from '../../src/modules/accounts/application/ports/accounts-repository.port.ts';
import { Account } from '../../src/modules/accounts/domain/entities/account.entity.ts';
import type { AccountId } from '../../src/modules/accounts/domain/value-objects/account-id.vo.ts';
import { Email } from '../../src/modules/accounts/domain/value-objects/email.vo.ts';
import { Name } from '../../src/modules/accounts/domain/value-objects/name.vo.ts';
import { PasswordHash } from '../../src/modules/accounts/domain/value-objects/password-hash.vo.ts';
import { Username } from '../../src/modules/accounts/domain/value-objects/username.vo.ts';
import { BcryptPasswordHasher } from '../../src/modules/accounts/infrastructure/security/bcrypt-password-hasher.security.ts';
import { EntityNotFoundError } from '../../src/modules/shared/domain/exceptions.ts';
import { SESSION_COOKIE_NAME } from '../../src/plugins/external/session.plugin.ts';

export const PASSWORD = randomUUID();
const passwordHash = await new BcryptPasswordHasher().hash(PASSWORD);

export class AccountsRepository implements AccountsRepositoryPort {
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
        this.accounts.delete(id.value);
    }
}

// JSON round trips reproduce the string dates returned by the PostgreSQL session store.
export class JsonSessionStore implements SessionStore {
    public readonly sessions = new Map<string, Session>();
    public setError?: Error;
    public getError?: Error;
    public destroyError?: Error;

    public set(id: string, session: Session, callback: (error?: Error) => void): void {
        if (this.setError) return callback(this.setError);
        const serialized = JSON.stringify(session);
        this.sessions.set(id, JSON.parse(serialized) as Session);
        callback();
    }

    public get(
        id: string,
        callback: (error: Error | undefined, session?: Session | null) => void
    ): void {
        callback(this.getError, this.sessions.get(id) ?? null);
    }

    public destroy(id: string, callback: (error?: Error) => void): void {
        if (this.destroyError) return callback(this.destroyError);
        this.sessions.delete(id);
        callback();
    }
}

export function cookieFrom(response: { cookies: { name: string; value: string }[] }): string {
    const cookie = response.cookies.find((item) => item.name === SESSION_COOKIE_NAME);
    if (!cookie) throw new Error('Session cookie was not set');
    return `${cookie.name}=${encodeURIComponent(cookie.value)}`;
}

function sessionId(cookie: string): string {
    const value = cookie.slice(cookie.indexOf('=') + 1);
    const [id] = decodeURIComponent(value).split('.');
    if (!id) throw new Error('Invalid session cookie');
    return id;
}

export async function createAuthFixture(
    context: TestContext,
    options: { trustProxy?: boolean } = {}
) {
    const app = Fastify({ logger: false, ...options });
    context.after(() => app.close());
    const repository = new AccountsRepository();
    const store = new JsonSessionStore();
    const account = Account.create({
        username: Username.from('demo-user'),
        email: Email.from('demo@example.com'),
        passwordHash: PasswordHash.from(passwordHash),
        firstName: Name.from('Demo'),
        lastName: Name.from('User'),
        profileImageUrl: null,
    });
    await repository.insert(account);
    await app.register(fp(serviceApp), {
        sessionStore: store,
        overrides(container) {
            container.register({ accountsRepository: asValue(repository) });
        },
    });
    await app.ready();

    async function csrf(cookie?: string) {
        const response = await app.inject({
            method: 'GET',
            url: '/csrf-token',
            headers: cookie ? { cookie } : {},
        });
        if (response.statusCode !== 200) throw new Error(response.body);
        return {
            cookie: cookieFrom(response),
            token: response.json<{ csrfToken: string }>().csrfToken,
        };
    }

    async function login(emailOrUsername = account.username.value) {
        const anonymous = await csrf();
        const response = await app.inject({
            method: 'POST',
            url: '/session',
            headers: { cookie: anonymous.cookie, 'x-csrf-token': anonymous.token },
            payload: { emailOrUsername, password: PASSWORD },
        });
        if (response.statusCode !== 200) throw new Error(response.body);
        return { cookie: cookieFrom(response), anonymous, response };
    }

    return { app, repository, store, account, csrf, login, sessionId };
}
