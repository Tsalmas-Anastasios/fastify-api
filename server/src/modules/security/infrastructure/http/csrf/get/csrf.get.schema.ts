import * as z from 'zod';

export const CsrfTokenGetResponseSchema = z
    .object({ csrfToken: z.string() })
    .meta({ id: 'CsrfTokenGetResponse', description: 'CSRF token for the current session' });
