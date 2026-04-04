import { ApplicationDataConfig } from './application-data.config.ts';
import { IntegrationsConfig } from './integrations/index.integrations.config.ts';

type NODE_ENVIRONMENT = 'development' | 'production' | 'test';

export class AppConfig {
    public readonly NODE_ENV: NODE_ENVIRONMENT;
    public readonly integrations: IntegrationsConfig;
    public readonly details: ApplicationDataConfig;

    constructor() {
        this.NODE_ENV = process.env.NODE_ENV as NODE_ENVIRONMENT;
        this.integrations = new IntegrationsConfig();
        this.details = new ApplicationDataConfig();
    }
}

export const appConfig = new AppConfig();
