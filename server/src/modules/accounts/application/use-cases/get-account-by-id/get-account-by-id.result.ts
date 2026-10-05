import type { Result } from '../../../../../shared/result.shared.ts';
import type { AccountPublic } from '../../models/account.model.ts';

export type GetAccountByIdResult = Result<
    AccountPublic,
    'invalid_account_id' | 'account_not_found'
>;
