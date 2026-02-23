import { SequelizeModuleOptions } from "@nestjs/sequelize";
import { User } from "../users/entities/user.entity";
import { RefreshToken } from "../users/entities/refresh-token.entity";
import { Task } from "../tasks/entities/task.entity";

export const getDatabaseConfig = (): SequelizeModuleOptions => ({
  dialect: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432", 10),
  username: process.env.DB_USERNAME || "postgres",
  password: process.env.DB_PASSWORD || "123456",
  database: process.env.DB_DATABASE || "weenggs_tasks",
  models: [User, RefreshToken, Task],
  autoLoadModels: false,
  synchronize: true,
  logging: process.env.NODE_ENV === "development" ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
  },
});
