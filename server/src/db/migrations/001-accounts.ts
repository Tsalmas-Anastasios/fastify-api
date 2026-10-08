import { DataTypes, type QueryInterface } from 'sequelize';

import { ACCOUNTS_TABLE } from '../tables.ts';

export async function up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.createTable(ACCOUNTS_TABLE, {
        accountId: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
        username: { type: DataTypes.STRING, allowNull: false, unique: true },
        email: { type: DataTypes.STRING, allowNull: false, unique: true },
        password: { type: DataTypes.STRING, allowNull: false },
        firstName: { type: DataTypes.STRING, allowNull: false },
        lastName: { type: DataTypes.STRING, allowNull: false },
        profileImageUrl: { type: DataTypes.STRING, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
    });
}

export async function down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.dropTable(ACCOUNTS_TABLE);
}
