import type { Result } from '../../../../../shared/result.shared.ts';
import type { AccountPublic } from '../../models/account.model.ts';

export type CreateAccountResult = Result<
    AccountPublic,
    | 'invalid_account_data'
    | 'password_confirmation_mismatch'
    | 'email_already_in_use'
    | 'username_already_in_use'
>;
