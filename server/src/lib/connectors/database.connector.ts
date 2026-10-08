import { Sequelize } from 'sequelize';

import { appConfig } from '../../config/index.config.ts';

export function createDatabase(): Sequelize {
    return new Sequelize({
        dialect: 'postgres',
        host: appConfig.integrations.databases.data.host,
        port: appConfig.integrations.databases.data.port,
        database: appConfig.integrations.databases.data.database,
        username: appConfig.integrations.databases.data.username,
        password: appConfig.integrations.databases.data.password,
        // logging: appConfig.database.logging,
    });
}

export async function assertDatabaseConnection(database: Sequelize): Promise<void> {
    try {
        await database.authenticate();
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        throw error;
    }
}
