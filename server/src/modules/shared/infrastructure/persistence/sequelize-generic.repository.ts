import type { CreationAttributes, Model, ModelStatic, WhereOptions } from 'sequelize';

import type Entity from '../../domain/entity.base.ts';
import type { EntityMapper } from '../../domain/entity.mapper.ts';
import { EntityNotFoundError } from '../../domain/exceptions.ts';
import type { RepositoryPort } from '../../domain/repository.port.ts';

export abstract class SequelizeGenericRepository<
    TEntity extends Entity,
    TRecord extends object,
> implements RepositoryPort<TEntity> {
    protected readonly model: ModelStatic<Model<TRecord, TRecord>>;
    protected readonly mapper: EntityMapper<TEntity, TRecord>;
    private readonly idAttribute: keyof TRecord;

    protected constructor(
        model: ModelStatic<Model<TRecord, TRecord>>,
        mapper: EntityMapper<TEntity, TRecord>,
        idAttribute: keyof TRecord
    ) {
        this.model = model;
        this.mapper = mapper;
        this.idAttribute = idAttribute;
    }

    public async getAll(): Promise<TEntity[]> {
        const rows = await this.model.findAll();
        return rows.map((row) => this.mapper.toDomain(row.get({ plain: true })));
    }

    public async findById(id: TEntity['id']): Promise<TEntity | null> {
        const row = await this.model.findByPk(id.value);
        return row ? this.mapper.toDomain(row.get({ plain: true })) : null;
    }

    public async insert(entity: TEntity): Promise<TEntity> {
        const row = await this.model.create(
            this.mapper.toPersistence(entity) as unknown as CreationAttributes<
                Model<TRecord, TRecord>
            >
        );
        return this.mapper.toDomain(row.get({ plain: true }));
    }

    public async update(entity: TEntity): Promise<TEntity> {
        const [updatedRows] = await this.model.update(this.mapper.toPersistence(entity), {
            where: this.idWhere(entity.id),
        });

        if (updatedRows === 0) {
            throw new EntityNotFoundError(this.model.name, entity.id.value);
        }
        return entity;
    }

    public async delete(id: TEntity['id']): Promise<void> {
        const deletedRows = await this.model.destroy({ where: this.idWhere(id) });
        if (deletedRows === 0) throw new EntityNotFoundError(this.model.name, id.value);
    }

    private idWhere(id: TEntity['id']): WhereOptions<TRecord> {
        return { [this.idAttribute]: id.value } as WhereOptions<TRecord>;
    }
}
