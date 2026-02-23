import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    @InjectModel(RefreshToken)
    private readonly refreshTokenModel: typeof RefreshToken,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ where: { email: email.toLowerCase() } });
  }

  async findById(id: number): Promise<User | null> {
    return this.userModel.findByPk(id);
  }

  async create(data: {
    email: string;
    password: string;
    name: string;
    role?: UserRole;
  }): Promise<User> {
    return this.userModel.create({
      email: data.email.toLowerCase(),
      password: data.password,
      name: data.name,
      role: data.role ?? UserRole.USER,
    });
  }

  async createRefreshToken(
    userId: number,
    token: string,
    expiresAt: Date,
  ): Promise<RefreshToken> {
    return this.refreshTokenModel.create({
      userId,
      token,
      expiresAt,
    });
  }

  async findRefreshToken(token: string): Promise<RefreshToken | null> {
    return this.refreshTokenModel.findOne({
      where: {
        token,
        revoked: false,
        expiresAt: { [Op.gt]: new Date() },
      },
    });
  }

  async revokeRefreshToken(token: string): Promise<boolean> {
    const [affected] = await this.refreshTokenModel.update(
      { revoked: true },
      { where: { token } },
    );
    return affected > 0;
  }

  async revokeAllUserTokens(userId: number): Promise<number> {
    const [affected] = await this.refreshTokenModel.update(
      { revoked: true },
      { where: { userId } },
    );
    return affected;
  }
}
