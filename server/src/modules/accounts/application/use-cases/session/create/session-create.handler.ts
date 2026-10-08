import { failure, success } from '../../../../../../shared/result.shared.ts';
import { DomainError } from '../../../../../shared/domain/exceptions.ts';
import type { PasswordHasher } from '../../../../domain/ports/password-hasher.port.ts';
import { Email } from '../../../../domain/value-objects/email.vo.ts';
import { RawPassword } from '../../../../domain/value-objects/raw-password.vo.ts';
import { Username } from '../../../../domain/value-objects/username.vo.ts';
import { toAccountPublic } from '../../../models/account.model.ts';
import type { AccountsRepositoryPort } from '../../../ports/accounts-repository.port.ts';
import type { SessionCreateCommand } from './session-create.command.ts';
import type { SessionCreateResult } from './session-create.result.ts';
import type { SessionCreateUseCase } from './session-create.usecase.ts';

export class SessionCreateHandler implements SessionCreateUseCase {
    private readonly accountsRepository: AccountsRepositoryPort;
    private readonly passwordHasher: PasswordHasher;

    constructor({
        accountsRepository,
        passwordHasher,
    }: {
        accountsRepository: AccountsRepositoryPort;
        passwordHasher: PasswordHasher;
    }) {
        this.accountsRepository = accountsRepository;
        this.passwordHasher = passwordHasher;
    }

    public async execute(command: SessionCreateCommand): Promise<SessionCreateResult> {
        let identifier: Email | Username;
        let password: RawPassword;
        try {
            const value = command.emailOrUsername.trim();
            identifier = value.includes('@') ? Email.from(value) : Username.from(value);
            password = RawPassword.from(command.password);
        } catch (error) {
            if (error instanceof DomainError) return failure('invalid_credentials');
            throw error;
        }

        const account =
            identifier instanceof Email
                ? await this.accountsRepository.findByEmail(identifier)
                : await this.accountsRepository.findByUsername(identifier);

        if (!account || !(await account.verifyPassword(password, this.passwordHasher))) {
            return failure('invalid_credentials');
        }

        return success({ user: toAccountPublic(account) });
    }
}
