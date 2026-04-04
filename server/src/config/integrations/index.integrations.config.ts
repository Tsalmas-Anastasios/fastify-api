import { DatabaseConfig } from './database/index.database.integrations.config.ts';

export class IntegrationsConfig {
    public readonly databases: DatabaseConfig;

    constructor() {
        this.databases = new DatabaseConfig();
    }
}
