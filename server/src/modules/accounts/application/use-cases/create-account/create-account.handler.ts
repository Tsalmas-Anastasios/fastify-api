import { failure, success } from '../../../../../shared/result.shared.ts';
import { DomainError } from '../../../../shared/domain/exceptions.ts';
import { Account } from '../../../domain/entities/account.entity.ts';
import { AccountAlreadyExistsError } from '../../../domain/exceptions/account.exceptions.ts';
import type { PasswordHasher } from '../../../domain/ports/password-hasher.port.ts';
import { Email } from '../../../domain/value-objects/email.vo.ts';
import { Name } from '../../../domain/value-objects/name.vo.ts';
import { PasswordHash } from '../../../domain/value-objects/password-hash.vo.ts';
import { ProfileImageUrl } from '../../../domain/value-objects/profile-image-url.vo.ts';
import { RawPassword } from '../../../domain/value-objects/raw-password.vo.ts';
import { Username } from '../../../domain/value-objects/username.vo.ts';
import { toAccountPublic } from '../../models/account.model.ts';
import type { AccountsRepositoryPort } from '../../ports/accounts-repository.port.ts';
import type { CreateAccountCommand } from './create-account.command.ts';
import type { CreateAccountResult } from './create-account.result.ts';
import type { CreateAccountUseCase } from './create-account.usecase.ts';

export class CreateAccountHandler implements CreateAccountUseCase {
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

    public async execute(command: CreateAccountCommand): Promise<CreateAccountResult> {
        if (command.password !== command.confirmPassword) {
            return failure('password_confirmation_mismatch');
        }

        let properties: ReturnType<CreateAccountHandler['parseCommand']>;
        try {
            properties = this.parseCommand(command);
        } catch (error) {
            if (error instanceof DomainError) return failure('invalid_account_data');
            throw error;
        }

        if (await this.accountsRepository.findByEmail(properties.email))
            return failure('email_already_in_use');
        if (await this.accountsRepository.findByUsername(properties.username))
            return failure('username_already_in_use');

        const { password, ...accountProperties } = properties;
        const account = Account.create({
            ...accountProperties,
            passwordHash: PasswordHash.from(await this.passwordHasher.hash(password.value)),
        });
        try {
            const savedAccount = await this.accountsRepository.insert(account);
            return success(toAccountPublic(savedAccount));
        } catch (error) {
            if (error instanceof AccountAlreadyExistsError) {
                return failure(
                    error.field === 'email' ? 'email_already_in_use' : 'username_already_in_use'
                );
            }
            throw error;
        }
    }

    private parseCommand(command: CreateAccountCommand) {
        return {
            email: Email.from(command.email),
            username: Username.from(command.username),
            firstName: Name.from(command.firstName),
            lastName: Name.from(command.lastName),
            password: RawPassword.from(command.password),
            profileImageUrl:
                command.profileImageUrl === undefined
                    ? null
                    : ProfileImageUrl.from(command.profileImageUrl),
        };
    }
}
