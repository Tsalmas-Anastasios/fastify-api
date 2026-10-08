import type { Result } from '../../../../../../shared/result.shared.ts';
import type { AccountPublic } from '../../../models/account.model.ts';

export type SessionCreateResult = Result<{ user: AccountPublic }, 'invalid_credentials'>;
