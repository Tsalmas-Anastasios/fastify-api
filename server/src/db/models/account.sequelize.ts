import { DataTypes, Model, Sequelize } from 'sequelize';

import type { Account } from '../../models/account.model.ts';

export class AccountModel extends Model<Account> implements Account {
    declare public accountId: string;
    declare public username: string;
    declare public email: string;
    declare public password: string;
    declare public firstName: string;
    declare public lastName: string;
    declare public profileImageUrl?: string;
    declare public createdAt: string | Date;
    declare public updatedAt: string | Date;
}

export function initAccountModel(sequelize: Sequelize): typeof AccountModel {
    AccountModel.init(
        {
            accountId: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
            username: { type: DataTypes.STRING, allowNull: false, unique: true },
            email: { type: DataTypes.STRING, allowNull: false, unique: true },
            password: { type: DataTypes.STRING, allowNull: false },
            firstName: { type: DataTypes.STRING, allowNull: false },
            lastName: { type: DataTypes.STRING, allowNull: false },
            profileImageUrl: { type: DataTypes.STRING, allowNull: true },
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE,
        },
        {
            sequelize,
            tableName: 'accounts',
            timestamps: true,
        }
    );

    return AccountModel;
}
