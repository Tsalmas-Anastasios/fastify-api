import * as z from 'zod';

export const HealthResponseSchema = z
    .object({
        ok: z.literal(true),
    })
    .meta({
        id: 'HealthResponse',
        description: 'Health check response',
    });
