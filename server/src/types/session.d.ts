import 'fastify';

import type { AccountPublic } from '../modules/accounts/application/models/account.model.ts';
import type { SessionModel } from '../modules/accounts/application/models/session.model.ts';

declare module 'fastify' {
    interface Session {
        accountId?: string;
        user?: Omit<AccountPublic, 'createdAt' | 'updatedAt'> & {
            createdAt: Date | string;
            updatedAt: Date | string;
        };
        createdAt?: Date | string;
    }

    interface FastifyRequest {
        sessionData: SessionModel | null;
    }
}
