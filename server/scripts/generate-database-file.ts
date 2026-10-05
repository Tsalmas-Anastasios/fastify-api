import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
        name: { type: 'string' },
        'options-path': {
            type: 'string',
            default: path.resolve(import.meta.dirname, '../.sequelizerc.cjs'),
        },
        'migrations-path': { type: 'string' },
        'seeders-path': { type: 'string' },
    },
});

const [kind] = positionals;
if (positionals.length !== 1 || (kind !== 'migration' && kind !== 'seed')) {
    throw new Error('Expected migration or seed as the generator type');
}

const name = values.name;
if (!name || !/^[\w-]+$/.test(name)) {
    throw new Error('Provide --name using letters, numbers, underscores or hyphens');
}

const require = createRequire(import.meta.url);
const options: Record<'migrations-path' | 'seeders-path', string> = require(
    path.resolve(values['options-path'])
);
const directoryKey = kind === 'migration' ? 'migrations-path' : 'seeders-path';
const directory = path.resolve(values[directoryKey] ?? options[directoryKey]);
const timestamp = new Date().toISOString().replaceAll(/\D/g, '').slice(0, 14);
const file = path.join(directory, `${timestamp}-${name}.ts`);
const action = kind === 'migration' ? 'migration' : 'seed data';

const template = `import type { QueryInterface } from 'sequelize';

export async function up(_queryInterface: QueryInterface): Promise<void> {
    // Implement ${action} here.
}

export async function down(_queryInterface: QueryInterface): Promise<void> {
    // Revert ${action} here.
}
`;

await mkdir(directory, { recursive: true });
await writeFile(file, template, { flag: 'wx' });
process.stdout.write(`New ${kind} was created at ${file}\n`);
