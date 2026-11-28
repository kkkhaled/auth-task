import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

/**
 * Every environment variable the API reads. Validated once at startup, so a
 * missing or malformed value stops the app instead of failing at runtime.
 */
export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number;

  @IsString()
  @IsNotEmpty()
  MONGODB_URI: string;

  /** HS256 signing secret for access tokens. */
  @IsString()
  @MinLength(32)
  JWT_SECRET: string;

  /** Access token lifetime, in seconds. */
  @IsInt()
  @Min(1)
  JWT_EXPIRES_IN: number;

  /** Refresh token (session) lifetime, in seconds. */
  @IsInt()
  @Min(1)
  JWT_REFRESH_EXPIRES_IN: number;

  /** bcrypt cost factor. Each step doubles the hashing time. */
  @IsInt()
  @Min(10)
  @Max(15)
  BCRYPT_SALT_ROUNDS: number;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(env, { skipMissingProperties: false });

  if (errors.length > 0) {
    const details = errors
      .map((error) => `  - ${error.property}: ${Object.values(error.constraints ?? {}).join(', ')}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${details}`);
  }

  return env;
}
