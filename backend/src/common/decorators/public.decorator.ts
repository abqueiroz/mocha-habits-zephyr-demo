// From Mocha Habits (backend/src/common/decorators/public.decorator.ts).
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Opens a route to requests without a session. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
