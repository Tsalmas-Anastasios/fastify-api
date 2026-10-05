import { DataTypes, Model, type Sequelize } from 'sequelize';

import { ACCOUNTS_TABLE } from '../../../../db/tables.ts';
import type { AccountRecord } from '../persistence/account-model.types.ts';

export class AccountModel extends Model<AccountRecord, AccountRecord> implements AccountRecord {
    declare public accountId: string;
    declare public username: string;
    declare public email: string;
    declare public password: string;
    declare public firstName: string;
    declare public lastName: string;
    declare public profileImageUrl: string | null;
    declare public createdAt: Date;
    declare public updatedAt: Date;
}

export function initAccountModel(sequelize: Sequelize): typeof AccountModel {
    // Each database instance owns its model class, so test containers stay independent.
    class InitializedAccountModel extends AccountModel {}

    InitializedAccountModel.init(
        {
            accountId: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
            username: { type: DataTypes.STRING, allowNull: false, unique: true },
            email: { type: DataTypes.STRING, allowNull: false, unique: true },
            password: { type: DataTypes.STRING, allowNull: false },
            firstName: { type: DataTypes.STRING, allowNull: false },
            lastName: { type: DataTypes.STRING, allowNull: false },
            profileImageUrl: { type: DataTypes.STRING, allowNull: true },
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE,
        },
        { sequelize, modelName: 'Account', tableName: ACCOUNTS_TABLE, timestamps: true }
    );

    return InitializedAccountModel;
}
