import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { UsersRepository } from './users.repository';

@Module({
  imports: [
    SequelizeModule.forFeature([User, RefreshToken]),
  ],
  providers: [UsersRepository],
  exports: [UsersRepository, SequelizeModule],
})
export class UsersModule {}
