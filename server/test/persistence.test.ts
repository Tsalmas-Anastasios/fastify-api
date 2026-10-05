import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { Sequelize, UniqueConstraintError } from 'sequelize';

import { AccountAlreadyExistsError } from '../src/modules/accounts/domain/exceptions/account.exceptions.ts';
import { AccountId } from '../src/modules/accounts/domain/value-objects/account-id.vo.ts';
import { Email } from '../src/modules/accounts/domain/value-objects/email.vo.ts';
import { Username } from '../src/modules/accounts/domain/value-objects/username.vo.ts';
import { initAccountModel } from '../src/modules/accounts/infrastructure/models/account.sequelize.ts';
import { accountMapper } from '../src/modules/accounts/infrastructure/persistence/account.mapper.ts';
import { SequelizeAccountsRepository } from '../src/modules/accounts/infrastructure/persistence/sequelize-accounts.repository.ts';
import { EntityNotFoundError } from '../src/modules/shared/domain/exceptions.ts';

const record = {
    accountId: '2a4e0d66-8a70-40fc-99b8-e1fc662026c5',
    username: 'demo-user',
    email: 'demo@example.com',
    password: 'example-password-hash',
    firstName: 'Demo',
    lastName: 'User',
    profileImageUrl: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

function createRepository() {
    const database = new Sequelize({ dialect: 'postgres', logging: false });
    const accountModel = initAccountModel(database);
    const repository = new SequelizeAccountsRepository({ accountModel });
    return { database, accountModel, repository };
}

test('the mapper preserves persistence fields and excludes credentials from public responses', () => {
    const account = accountMapper.toDomain(record);
    assert.equal(account.id.value, record.accountId);
    assert.equal(account.passwordHash.value, record.password);
    assert.deepEqual(accountMapper.toPersistence(account), record);
    const response = accountMapper.toResponse(account);
    assert.equal('password' in response, false);
    assert.equal('passwordHash' in response, false);
    assert.equal(response.profileImageUrl, undefined);
});

test('the Sequelize repository maps rows and targets accountId for update and delete', async (context) => {
    const { database, accountModel, repository } = createRepository();
    context.after(() => database.close());
    const row = accountModel.build(record);
    const account = accountMapper.toDomain(record);
    const find = mock.method(accountModel, 'findByPk', async () => row);
    const findOne = mock.method(accountModel, 'findOne', async () => row);
    mock.method(accountModel, 'findAll', async () => [row]);
    const insert = mock.method(accountModel, 'create', async () => row);
    const update = mock.method(accountModel, 'update', async () => [1]);
    const destroy = mock.method(accountModel, 'destroy', async () => 1);

    const foundAccount = await repository.findById(account.id);
    assert.equal(foundAccount?.id.value, record.accountId);
    assert.deepEqual(find.mock.calls[0]?.arguments, [record.accountId]);
    await repository.findByEmail(Email.from(record.email));
    assert.deepEqual(findOne.mock.calls[0]?.arguments, [{ where: { email: record.email } }]);
    await repository.findByUsername(Username.from(record.username));
    assert.deepEqual(findOne.mock.calls[1]?.arguments, [{ where: { username: record.username } }]);
    const accounts = await repository.getAll();
    assert.equal(accounts.length, 1);
    await repository.insert(account);
    assert.deepEqual(insert.mock.calls[0]?.arguments, [record]);
    await repository.update(account);
    assert.deepEqual(update.mock.calls[0]?.arguments, [
        record,
        { where: { accountId: record.accountId } },
    ]);
    await repository.delete(account.id);
    assert.deepEqual(destroy.mock.calls[0]?.arguments, [
        { where: { accountId: record.accountId } },
    ]);
    assert.equal(accountModel.getAttributes().accountId?.autoIncrement, undefined);
});

test('missing repository rows and database uniqueness failures become domain outcomes', async (context) => {
    const { database, accountModel, repository } = createRepository();
    context.after(() => database.close());
    const account = accountMapper.toDomain(record);
    mock.method(accountModel, 'findByPk', async () => null);
    mock.method(accountModel, 'update', async () => [0]);
    mock.method(accountModel, 'destroy', async () => 0);
    assert.equal(await repository.findById(AccountId.from(record.accountId)), null);
    await assert.rejects(repository.update(account), EntityNotFoundError);
    await assert.rejects(repository.delete(account.id), EntityNotFoundError);

    mock.method(accountModel, 'create', async () => {
        throw new UniqueConstraintError({
            fields: { email: record.email },
            errors: [],
        });
    });
    await assert.rejects(
        repository.insert(account),
        (error) => error instanceof AccountAlreadyExistsError && error.field === 'email'
    );
});
