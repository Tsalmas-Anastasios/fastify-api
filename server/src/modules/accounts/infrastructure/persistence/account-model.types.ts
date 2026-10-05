import * as z from 'zod';

export const accountDatabaseSchema = z.object({
    accountId: z.uuid(),
    username: z.string(),
    email: z.string(),
    password: z.string(),
    firstName: z.string(),
    lastName: z.string(),
    profileImageUrl: z
        .string()
        .nullish()
        .transform((value) => value ?? null),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
});

export type AccountRecord = z.output<typeof accountDatabaseSchema>;
