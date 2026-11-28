import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model, Types } from 'mongoose';
import { EnvironmentVariables } from '../../core/config/env.validation';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  private readonly saltRounds: number;

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    configService: ConfigService<EnvironmentVariables, true>,
  ) {
    this.saltRounds = configService.get('BCRYPT_SALT_ROUNDS', { infer: true });
  }

  /** A duplicate email is rejected by the unique index (409 in the exception filter). */
  async create(data: Pick<User, 'name' | 'email' | 'password'>): Promise<UserDocument> {
    return this.userModel.create({
      ...data,
      password: await bcrypt.hash(data.password, this.saltRounds),
    });
  }

  findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  /** Returns the user only when the password matches. */
  async findByCredentials(email: string, password: string): Promise<UserDocument | null> {
    const user = await this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .exec();

    if (!user || !(await bcrypt.compare(password, user.password))) return null;
    return user;
  }
}
