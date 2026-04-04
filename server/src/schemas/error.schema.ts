import * as z from 'zod';

export const ErrorResponseSchema = z
    .object({
        message: z.string(),
    })
    .meta({
        id: 'ErrorResponse',
        description: 'Standard error response',
    });
