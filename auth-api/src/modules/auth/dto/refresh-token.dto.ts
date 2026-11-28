import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
  /** The refreshToken returned by signup, signin or refresh. */
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
