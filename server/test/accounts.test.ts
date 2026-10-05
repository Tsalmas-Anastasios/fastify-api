import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { CreateAccountHandler } from '../src/modules/accounts/application/use-cases/create-account/create-account.handler.ts';
import { GetAccountByIdHandler } from '../src/modules/accounts/application/use-cases/get-account-by-id/get-account-by-id.handler.ts';
import { AccountAlreadyExistsError } from '../src/modules/accounts/domain/exceptions/account.exceptions.ts';
import { AccountId } from '../src/modules/accounts/domain/value-objects/account-id.vo.ts';
import { Email } from '../src/modules/accounts/domain/value-objects/email.vo.ts';
import { Name } from '../src/modules/accounts/domain/value-objects/name.vo.ts';
import { PasswordHash } from '../src/modules/accounts/domain/value-objects/password-hash.vo.ts';
import { RawPassword } from '../src/modules/accounts/domain/value-objects/raw-password.vo.ts';
import { Username } from '../src/modules/accounts/domain/value-objects/username.vo.ts';
import { BcryptPasswordHasher } from '../src/modules/accounts/infrastructure/security/bcrypt-password-hasher.security.ts';
import { DomainError } from '../src/modules/shared/domain/exceptions.ts';
import { InMemoryAccountsRepository } from './helpers/in-memory-accounts.repository.ts';

const registration = {
    username: 'demo-user',
    email: 'DEMO@example.com',
    password: 'example-password',
    confirmPassword: 'example-password',
    firstName: ' Demo ',
    lastName: ' User ',
};

function createContext() {
    const repository = new InMemoryAccountsRepository();
    const hasher = new BcryptPasswordHasher();
    const createAccount = new CreateAccountHandler({
        accountsRepository: repository,
        passwordHasher: hasher,
    });
    const getAccount = new GetAccountByIdHandler({ accountsRepository: repository });
    return { repository, hasher, createAccount, getAccount };
}

test('account creation hashes credentials and retrieval returns only public data', async () => {
    const { repository, hasher, createAccount, getAccount } = createContext();
    const result = await createAccount.execute(registration);
    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.value.email, 'demo@example.com');
    assert.equal(result.value.firstName, 'Demo');
    assert.equal(result.value.lastName, 'User');
    assert.equal(AccountId.isValid(result.value.accountId), true);
    assert.equal('password' in result.value, false);
    assert.equal('passwordHash' in result.value, false);

    const account = await repository.findById(AccountId.from(result.value.accountId));
    assert.ok(account);
    assert.notEqual(account.passwordHash.value, registration.password);
    assert.equal(
        await account.verifyPassword(RawPassword.from(registration.password), hasher),
        true
    );
    assert.equal(await account.verifyPassword(RawPassword.from('wrong-password'), hasher), false);
    assert.deepEqual(await getAccount.execute({ accountId: account.id.value }), result);

    const createdAt = account.createdAt;
    createdAt.setFullYear(2000);
    assert.notEqual(account.createdAt.getFullYear(), 2000);
});

test('invalid registration fails before touching persistence or hashing', async () => {
    const { repository, hasher, createAccount } = createContext();
    const emailLookup = mock.method(repository, 'findByEmail');
    const hash = mock.method(hasher, 'hash');
    assert.deepEqual(
        await createAccount.execute({ ...registration, confirmPassword: 'different' }),
        {
            ok: false,
            reason: 'password_confirmation_mismatch',
        }
    );
    for (const changes of [
        { email: 'invalid' },
        { username: '!' },
        { firstName: ' ' },
        { password: 'short', confirmPassword: 'short' },
        { profileImageUrl: 'javascript:alert(1)' },
    ]) {
        assert.deepEqual(await createAccount.execute({ ...registration, ...changes }), {
            ok: false,
            reason: 'invalid_account_data',
        });
    }
    assert.equal(emailLookup.mock.callCount(), 0);
    assert.equal(hash.mock.callCount(), 0);
    assert.equal(repository.accounts.size, 0);
});

test('registration reports duplicate email and username, including a concurrent insert conflict', async () => {
    const { repository, createAccount } = createContext();
    await createAccount.execute(registration);
    assert.deepEqual(await createAccount.execute({ ...registration, username: 'other-user' }), {
        ok: false,
        reason: 'email_already_in_use',
    });
    assert.deepEqual(await createAccount.execute({ ...registration, email: 'other@example.com' }), {
        ok: false,
        reason: 'username_already_in_use',
    });
    mock.method(repository, 'insert', async () => {
        throw new AccountAlreadyExistsError('email');
    });
    assert.deepEqual(
        await createAccount.execute({
            ...registration,
            username: 'other-user',
            email: 'other@example.com',
        }),
        {
            ok: false,
            reason: 'email_already_in_use',
        }
    );
});

test('retrieval distinguishes invalid ids and missing accounts; storage errors propagate', async () => {
    const { repository, createAccount, getAccount } = createContext();
    assert.deepEqual(await getAccount.execute({ accountId: 'invalid' }), {
        ok: false,
        reason: 'invalid_account_id',
    });
    assert.deepEqual(await getAccount.execute({ accountId: AccountId.generate().value }), {
        ok: false,
        reason: 'account_not_found',
    });
    const unavailable = new Error('Database unavailable');
    mock.method(repository, 'findByEmail', async () => {
        throw unavailable;
    });
    await assert.rejects(createAccount.execute(registration), (error) => error === unavailable);
});

test('value objects enforce invariants and redact credentials', () => {
    assert.equal(Email.from(' USER@example.com ').equals(Email.from('user@example.com')), true);
    assert.equal(Username.from('demo-user').equals(Username.from('another-user')), false);
    assert.throws(() => AccountId.from('invalid'), DomainError);
    assert.throws(() => Name.from(' '), DomainError);
    assert.throws(() => RawPassword.from('é'.repeat(37)), DomainError);
    assert.throws(() => PasswordHash.from(' '), DomainError);
    const raw = RawPassword.from(registration.password);
    const hash = PasswordHash.from('example-hash');
    assert.equal(JSON.stringify(raw).includes(registration.password), false);
    assert.equal(JSON.stringify(hash).includes('example-hash'), false);
    assert.equal(raw.toString().includes(registration.password), false);
    assert.equal(hash.toString().includes('example-hash'), false);
});
