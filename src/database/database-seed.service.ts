import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import * as bcrypt from "bcrypt";
import { User } from "../users/entities/user.entity";
import { UserRole } from "../common/enums/user-role.enum";

const DEFAULT_ADMIN = {
  email: "admin@example.com",
  password: "Admin@123",
  name: "Admin User",
  role: UserRole.ADMIN,
};

@Injectable()
export class DatabaseSeedService implements OnApplicationBootstrap {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User
  ) {}

  async onApplicationBootstrap() {
    const sequelize = this.userModel.sequelize;
    if (sequelize) await sequelize.sync();
    await this.seedAdmin();
  }

  private async seedAdmin() {
    const existing = await this.userModel.findOne({
      where: { email: DEFAULT_ADMIN.email },
    });
    if (existing) return;

    const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 10);
    await this.userModel.create({
      email: DEFAULT_ADMIN.email,
      password: hashedPassword,
      name: DEFAULT_ADMIN.name,
      role: DEFAULT_ADMIN.role,
    });
    console.log("[DatabaseSeed] Default admin created: admin@example.com");
  }
}
