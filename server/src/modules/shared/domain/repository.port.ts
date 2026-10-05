import type Entity from './entity.base.ts';

export interface RepositoryPort<TEntity extends Entity> {
    getAll(): Promise<TEntity[]>;
    findById(id: TEntity['id']): Promise<TEntity | null>;
    insert(entity: TEntity): Promise<TEntity>;
    update(entity: TEntity): Promise<TEntity>;
    delete(id: TEntity['id']): Promise<void>;
}
