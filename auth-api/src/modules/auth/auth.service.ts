import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppException } from '../../core/exception/app-exception';
import { JwtPayload } from '../../core/types/auth.types';
import { IResponseData } from '../../core/types/response-data.interface';
import { createResponse } from '../../core/utils/response.util';
import { SessionsService } from '../sessions/sessions.service';
import { UserDocument } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import { SigninDto } from './dto/signin.dto';
import { SignupDto } from './dto/signup.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly sessionsService: SessionsService,
  ) {}

  async signup(signupDto: SignupDto): Promise<IResponseData> {
    const user = await this.usersService.create(signupDto);

    return createResponse(
      { user, ...(await this.issueTokens(user)) },
      'Signed up successfully',
      'تم إنشاء الحساب بنجاح',
      201,
    );
  }

  async signin({ email, password }: SigninDto): Promise<IResponseData> {
    const user = await this.usersService.findByCredentials(email, password);
    if (!user) {
      throw new AppException(
        'invalid credentials',
        {
          field: 'credentials',
          message: {
            english: 'Invalid email or password',
            arabic: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
          },
        },
        401,
      );
    }

    return createResponse(
      { user, ...(await this.issueTokens(user)) },
      'Signed in successfully',
      'تم تسجيل الدخول بنجاح',
    );
  }

  /** The old session was already revoked by RefreshTokenGuard. */
  async refresh(user: UserDocument): Promise<IResponseData> {
    return createResponse(
      await this.issueTokens(user),
      'Session refreshed successfully',
      'تم تحديث الجلسة بنجاح',
    );
  }

  /** Idempotent: an unknown or already revoked token still returns success. */
  async logout(refreshToken: string): Promise<IResponseData> {
    await this.sessionsService.revoke(refreshToken);
    return createResponse(null, 'Logged out successfully', 'تم تسجيل الخروج بنجاح');
  }

  me(user: UserDocument): IResponseData {
    return createResponse(user, 'User fetched successfully', 'تم جلب المستخدم بنجاح');
  }

  private async issueTokens(user: UserDocument) {
    const payload: JwtPayload = { sub: user.id };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      refreshToken: await this.sessionsService.create(user._id),
    };
  }
}
