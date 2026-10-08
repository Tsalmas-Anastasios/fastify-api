import * as z from 'zod';

import { SessionPublicSchema } from '../../../shared/schemas/session.schema.ts';

export const SessionGetResponseSchema = z.object({ session: SessionPublicSchema });
