import { DataConfig } from './data.database.integrations.config.ts';

export class DatabaseConfig {
    public readonly data: DataConfig;

    constructor() {
        this.data = new DataConfig();
    }
}
