import * as z from 'zod';

export const HealthResponseSchema = z
    .object({
        ok: z.literal(true),
    })
    .meta({
        openapi: {
            description: 'Health check response',
        },
    });
