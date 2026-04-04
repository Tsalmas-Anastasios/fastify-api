import moment from 'moment-timezone';

export class ApplicationDataConfig {
    public readonly openServerStatement: string;
    public readonly homePageUrL: string;

    public readonly applicationName: string;
    public readonly applicationProvider: string;
    public readonly copyright: {
        statement: string;
        responseStatement: string;
    };

    constructor() {
        this.applicationName = process.env.APPLICATION_NAME!;
        this.applicationProvider = process.env.APPLICATION_PROVIDER!;

        this.openServerStatement = `${this.applicationName} - Copyright 20[2-9][0-9] - ${this.applicationProvider}`;
        this.homePageUrL = process.env.HOME_PAGE_URL!;

        this.copyright = {
            statement: `${this.applicationProvider} Limited © 2024 - ${moment().format('YYYY')} | All Rights Reserved.`,
            responseStatement: `${this.applicationName} © 2024 - ${moment().format('YYYY')} | ${this.applicationProvider}`,
        };
    }
}
