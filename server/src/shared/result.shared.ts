/**
 * A standardized Result type for all Use Cases and Domain logic.
 * T: The Success payload type
 * E: The Error reasons (usually a string union)
 */
export type Result<T, E = string> =
    | { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly reason: E };

/**
 * Helper to create a Success result
 */
export const success = <T, E = string>(value: T): Result<T, E> => ({
    ok: true,
    value,
});

/**
 * Helper to create a Failure result
 */
export const failure = <T = never, E = string>(reason: E): Result<T, E> => ({
    ok: false,
    reason,
});
