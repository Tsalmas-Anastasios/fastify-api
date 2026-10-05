import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { SessionStore } from '@fastify/session';
import { asValue } from 'awilix';
import expressSession from 'express-session';
import Fastify from 'fastify';
import fp from 'fastify-plugin';

import { serviceApp } from '../src/app.ts';
import { InMemoryAccountsRepository } from './helpers/in-memory-accounts.repository.ts';

test('the full application serves health, OpenAPI and 404 responses with injectable dependencies', async (context) => {
    const app = Fastify({ logger: false });
    context.after(() => app.close());
    const accountsRepository = new InMemoryAccountsRepository();
    await app.register(fp(serviceApp), {
        sessionStore: new expressSession.MemoryStore() as unknown as SessionStore,
        overrides(container) {
            container.register({ accountsRepository: asValue(accountsRepository) });
        },
    });

    const health = await app.inject({ method: 'GET', url: '/health' });
    assert.equal(health.statusCode, 200);
    assert.deepEqual(health.json(), { ok: true });

    const schema = await app.inject({ method: 'GET', url: '/openapi.json' });
    assert.equal(schema.statusCode, 200);
    const document = schema.json<{ paths: Record<string, { get?: { tags: string[] } }> }>();
    assert.deepEqual(document.paths['/health']?.get?.tags, ['System']);
    assert.equal('/health/health' in document.paths, false);

    const missing = await app.inject({ method: 'GET', url: '/missing' });
    assert.equal(missing.statusCode, 404);
    assert.deepEqual(missing.json(), { message: 'Not found' });

    const scope = app.diContainer.createScope();
    context.after(() => scope.dispose());
    assert.equal(scope.cradle.accountsRepository, accountsRepository);
    assert.deepEqual(await scope.cradle.getAccountByIdUseCase.execute({ accountId: 'invalid' }), {
        ok: false,
        reason: 'invalid_account_id',
    });
});

test('DI scopes share infrastructure and isolate handlers and database model classes', async (context) => {
    const apps = [Fastify({ logger: false }), Fastify({ logger: false })];
    for (const app of apps) {
        context.after(() => app.close());
        await app.register(fp(serviceApp), {
            sessionStore: new expressSession.MemoryStore() as unknown as SessionStore,
        });
        await app.ready();
    }
    const [first, second] = apps;
    assert.ok(first);
    assert.ok(second);
    const firstScope = first.diContainer.createScope();
    const nextScope = first.diContainer.createScope();
    context.after(async () => {
        await firstScope.dispose();
        await nextScope.dispose();
    });

    assert.equal(firstScope.cradle.accountModel, nextScope.cradle.accountModel);
    assert.equal(firstScope.cradle.passwordHasher, nextScope.cradle.passwordHasher);
    assert.notEqual(firstScope.cradle.accountsRepository, nextScope.cradle.accountsRepository);
    assert.notEqual(firstScope.cradle.createAccountUseCase, nextScope.cradle.createAccountUseCase);
    assert.notEqual(first.diContainer.cradle.accountModel, second.diContainer.cradle.accountModel);
    assert.notEqual(first.diContainer.cradle.dbInstance, second.diContainer.cradle.dbInstance);
    assert.equal(
        first.diContainer.cradle.accountModel.sequelize,
        first.diContainer.cradle.dbInstance
    );
});
