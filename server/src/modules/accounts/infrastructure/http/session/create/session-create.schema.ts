import * as z from 'zod';

import { AccountPublicSchema } from '../../../shared/schemas/account.schema.ts';

export const SessionCreateRequestSchema = z.object({
    emailOrUsername: z
        .string()
        .trim()
        .pipe(z.union([z.email().max(255), z.string().regex(/^[\w-]{3,32}$/)])),
    password: z
        .string()
        .min(8)
        .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
            message: 'Password must contain at most 72 UTF-8 bytes',
        }),
});

export const SessionCreateSuccessResponseSchema = z.object({ user: AccountPublicSchema });

export const SessionCreateUnauthorizedResponseSchema = z.object({
    error: z.literal(true),
    message: z.string(),
});
