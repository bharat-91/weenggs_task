import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../users/entities/user.entity";
import { DatabaseSeedService } from "./database-seed.service";

@Module({
  imports: [SequelizeModule.forFeature([User])],
  providers: [DatabaseSeedService],
})
export class DatabaseModule {}
