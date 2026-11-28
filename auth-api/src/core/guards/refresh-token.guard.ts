import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SessionsService } from '../../modules/sessions/sessions.service';
import { UsersService } from '../../modules/users/users.service';
import { AppException } from '../exception/app-exception';
import { AuthenticatedRequest } from '../types/auth.types';

/**
 * Requires `{ "refreshToken": "..." }` in the body.
 * Consumes (revokes) the token's session, so the handler must issue a new pair.
 * Sets `request.user`.
 */
@Injectable()
export class RefreshTokenGuard implements CanActivate {
  constructor(
    private readonly sessionsService: SessionsService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    // Guards run before the ValidationPipe, so the body is checked here.
    const refreshToken: unknown = request.body?.refreshToken;

    const userId =
      typeof refreshToken === 'string' && refreshToken
        ? await this.sessionsService.consume(refreshToken)
        : null;
    const user = userId ? await this.usersService.findById(userId) : null;

    if (!user) {
      throw new AppException(
        'invalid refresh token',
        {
          field: 'refreshToken',
          message: {
            english: 'Invalid refresh token',
            arabic: 'رمز التحديث غير صالح',
          },
        },
        401,
      );
    }

    request.user = user;
    return true;
  }
}
