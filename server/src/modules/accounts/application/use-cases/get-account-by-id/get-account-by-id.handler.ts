import { failure, success } from '../../../../../shared/result.shared.ts';
import { AccountId } from '../../../domain/value-objects/account-id.vo.ts';
import { toAccountPublic } from '../../models/account.model.ts';
import type { AccountsRepositoryPort } from '../../ports/accounts-repository.port.ts';
import type { GetAccountByIdCommand } from './get-account-by-id.command.ts';
import type { GetAccountByIdResult } from './get-account-by-id.result.ts';
import type { GetAccountByIdUseCase } from './get-account-by-id.usecase.ts';

export class GetAccountByIdHandler implements GetAccountByIdUseCase {
    private readonly accountsRepository: AccountsRepositoryPort;

    constructor({ accountsRepository }: { accountsRepository: AccountsRepositoryPort }) {
        this.accountsRepository = accountsRepository;
    }

    public async execute(command: GetAccountByIdCommand): Promise<GetAccountByIdResult> {
        if (!AccountId.isValid(command.accountId)) return failure('invalid_account_id');
        const account = await this.accountsRepository.findById(AccountId.from(command.accountId));
        return account ? success(toAccountPublic(account)) : failure('account_not_found');
    }
}
