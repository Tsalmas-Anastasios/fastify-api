import { isDeepStrictEqual } from 'node:util';

export abstract class ValueObject<T extends object> {
    protected readonly properties: Readonly<T>;

    protected constructor(properties: T) {
        this.properties = Object.freeze({ ...properties });
    }

    public equals(other?: ValueObject<T>): boolean {
        return (
            other !== undefined &&
            this.constructor === other.constructor &&
            isDeepStrictEqual(this.properties, other.properties)
        );
    }

    public toString(): string {
        return `${this.constructor.name}(${JSON.stringify(this.properties)})`;
    }
}
