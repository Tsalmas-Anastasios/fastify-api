import * as z from 'zod';

export const SessionDeleteNoContentResponseSchema = z
    .null()
    .meta({ description: 'Session deleted successfully' });
