import type { SessionCreateCommand } from './session-create.command.ts';
import type { SessionCreateResult } from './session-create.result.ts';

export interface SessionCreateUseCase {
    execute(command: SessionCreateCommand): Promise<SessionCreateResult>;
}
