import type { Request } from 'express';
import type { User } from '../database/schema.js';

/**
 * Who a request acts as: the signed-in person's row. (Mocha's AuthUser picks a
 * few columns; the demo's services read the whole row, as they did with the
 * single demo user.)
 */
export type AuthUser = User;

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
