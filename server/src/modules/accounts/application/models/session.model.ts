import type { AccountPublic } from './account.model.ts';

export interface SessionModel {
    accountId: string;
    user: AccountPublic;
    id: string;
    createdAt: Date;
}
