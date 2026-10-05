import type { GetAccountByIdCommand } from './get-account-by-id.command.ts';
import type { GetAccountByIdResult } from './get-account-by-id.result.ts';

export interface GetAccountByIdUseCase {
    execute(command: GetAccountByIdCommand): Promise<GetAccountByIdResult>;
}
