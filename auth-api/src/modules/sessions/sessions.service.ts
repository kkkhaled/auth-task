import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { createHash, randomBytes } from 'node:crypto';
import { EnvironmentVariables } from '../../core/config/env.validation';
import { Session } from './schemas/session.schema';

@Injectable()
export class SessionsService {
  /** Seconds. */
  private readonly refreshExpiresIn: number;

  constructor(
    @InjectModel(Session.name) private readonly sessionModel: Model<Session>,
    configService: ConfigService<EnvironmentVariables, true>,
  ) {
    this.refreshExpiresIn = configService.get('JWT_REFRESH_EXPIRES_IN', { infer: true });
  }

  /** Creates a session and returns the raw refresh token (only shown to the client once). */
  async create(userId: Types.ObjectId): Promise<string> {
    const refreshToken = randomBytes(48).toString('hex');

    await this.sessionModel.create({
      userId,
      refreshTokenHash: this.hash(refreshToken),
      expiresAt: new Date(Date.now() + this.refreshExpiresIn * 1000),
    });

    return refreshToken;
  }

  /**
   * Revokes the session of a valid refresh token and returns its user id.
   * The revoke is atomic, so the same token can't be used twice in parallel.
   * Presenting an already revoked token means it was leaked or replayed, so
   * every session of that user is revoked. Returns null for any invalid token.
   */
  async consume(refreshToken: string): Promise<Types.ObjectId | null> {
    const refreshTokenHash = this.hash(refreshToken);
    const now = new Date();

    const session = await this.sessionModel
      .findOneAndUpdate(
        { refreshTokenHash, revokedAt: null, expiresAt: { $gt: now } },
        { revokedAt: now },
      )
      .exec();
    if (session) return session.userId;

    const reused = await this.sessionModel
      .findOne({ refreshTokenHash, revokedAt: { $ne: null } })
      .exec();
    if (reused) await this.revokeAll(reused.userId);

    return null;
  }

  /** Revokes the session of this refresh token, if it is still active. */
  async revoke(refreshToken: string): Promise<void> {
    await this.sessionModel
      .updateOne(
        { refreshTokenHash: this.hash(refreshToken), revokedAt: null },
        { revokedAt: new Date() },
      )
      .exec();
  }

  async revokeAll(userId: Types.ObjectId): Promise<void> {
    await this.sessionModel
      .updateMany({ userId, revokedAt: null }, { revokedAt: new Date() })
      .exec();
  }

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
