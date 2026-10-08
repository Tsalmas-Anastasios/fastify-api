import * as z from 'zod';

import { AccountPublicSchema } from './account.schema.ts';

export const SessionPublicSchema = z
    .object({
        accountId: z.uuid(),
        user: AccountPublicSchema,
        id: z.uuid(),
        createdAt: z.coerce.date(),
    })
    .meta({ id: 'SessionPublic', description: 'The current authenticated session' });
