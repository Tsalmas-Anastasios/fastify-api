export class DomainError extends Error {
    constructor(message: string) {
        super(message);
        this.name = new.target.name;
    }
}

export class EntityNotFoundError extends DomainError {
    constructor(entity: string, id: string) {
        super(`${entity} with id ${id} was not found`);
    }
}
