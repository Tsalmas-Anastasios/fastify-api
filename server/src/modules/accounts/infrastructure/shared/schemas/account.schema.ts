import * as z from 'zod';

export const AccountPublicSchema = z
    .object({
        accountId: z.uuid(),
        username: z.string(),
        email: z.email(),
        firstName: z.string(),
        lastName: z.string(),
        profileImageUrl: z.url().optional(),
        createdAt: z.coerce.date(),
        updatedAt: z.coerce.date(),
    })
    .meta({ id: 'AccountPublic', description: 'Public account information without credentials' });
