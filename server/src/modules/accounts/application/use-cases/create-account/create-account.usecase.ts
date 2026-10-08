import type { CreateAccountCommand } from './create-account.command.ts';
import type { CreateAccountResult } from './create-account.result.ts';

export interface CreateAccountUseCase {
    execute(command: CreateAccountCommand): Promise<CreateAccountResult>;
}
