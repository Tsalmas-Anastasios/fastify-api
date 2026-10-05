export interface EntityMapper<TEntity, TPersistence, TResponse = unknown> {
    toDomain(record: TPersistence): TEntity;
    toPersistence(entity: TEntity): TPersistence;
    toResponse(entity: TEntity): TResponse;
}
