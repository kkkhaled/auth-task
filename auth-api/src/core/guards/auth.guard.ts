import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../modules/users/users.service';
import { AppException } from '../exception/app-exception';
import { AuthenticatedRequest, JwtPayload } from '../types/auth.types';

const unauthorized = () =>
  new AppException(
    'unauthorized',
    {
      field: 'authorization',
      message: { english: 'Unauthorized', arabic: 'غير مصرح' },
    },
    401,
  );

/**
 * Requires `Authorization: Bearer <accessToken>`.
 * The user is reloaded on every request, so a deleted user is rejected at once.
 * Sets `request.user`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw unauthorized();

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new AppException(
        'session expired',
        {
          field: 'authorization',
          message: {
            english: 'Login session expired',
            arabic: 'انتهت مدة تسجيل الدخول',
          },
        },
        401,
      );
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) throw unauthorized();

    request.user = user;
    return true;
  }
}
