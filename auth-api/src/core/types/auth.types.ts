import { Request } from 'express';
import { UserDocument } from '../../modules/users/schemas/user.schema';

/** Payload signed into the access token. */
export interface JwtPayload {
  sub: string;
}

/** Request after AuthGuard or RefreshTokenGuard has run. */
export interface AuthenticatedRequest extends Request {
  user: UserDocument;
}
