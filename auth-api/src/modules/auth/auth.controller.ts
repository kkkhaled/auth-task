import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../core/decorators/current-user.decorator';
import { AuthGuard } from '../../core/guards/auth.guard';
import { RefreshTokenGuard } from '../../core/guards/refresh-token.guard';
import { UserDocument } from '../users/schemas/user.schema';
import { AuthService } from './auth.service';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { SigninDto } from './dto/signin.dto';
import { SignupDto } from './dto/signup.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Create an account and get tokens' })
  @ApiCreatedResponse({ description: 'Returns user, accessToken and refreshToken' })
  @ApiConflictResponse({ description: 'Email already exists' })
  signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }

  @Post('signin')
  @HttpCode(200)
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiOkResponse({ description: 'Returns user, accessToken and refreshToken' })
  @ApiUnauthorizedResponse({ description: 'Invalid email or password' })
  signin(@Body() signinDto: SigninDto) {
    return this.authService.signin(signinDto);
  }

  /** The body is validated by RefreshTokenGuard; the DTO documents its shape. */
  @Post('refresh')
  @HttpCode(200)
  @UseGuards(RefreshTokenGuard)
  @ApiOperation({
    summary: 'Exchange a refresh token for a new token pair',
    description:
      'The sent refresh token is revoked. Reusing a revoked token revokes every session of the user.',
  })
  @ApiOkResponse({ description: 'Returns a new accessToken and refreshToken' })
  @ApiUnauthorizedResponse({ description: 'Invalid, expired or reused refresh token' })
  refresh(@CurrentUser() user: UserDocument, @Body() _body: RefreshTokenDto) {
    return this.authService.refresh(user);
  }

  /**
   * Public on purpose: the access token may already be expired at logout,
   * and holding the refresh token is the proof of the session.
   */
  @Post('logout')
  @HttpCode(200)
  @ApiOperation({ summary: 'Revoke the session of a refresh token' })
  @ApiOkResponse({ description: 'Session revoked (also returned for unknown tokens)' })
  logout(@Body() { refreshToken }: RefreshTokenDto) {
    return this.authService.logout(refreshToken);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the signed-in user' })
  @ApiOkResponse({ description: 'Returns the current user' })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid or expired access token' })
  me(@CurrentUser() user: UserDocument) {
    return this.authService.me(user);
  }
}
