import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from '../user/entities/user.entity';
import { Coffee } from '../coffee/entities/coffee.entity';
import { Theme } from '../coffee/entities/theme.entity';
import { PasswordResetToken } from '../auth/entities/password-reset-token.entity';
import { join } from 'path';
import { PasswordResetToken } from '../auth/entities/password-reset-token.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  entities: [User, Coffee, Theme, PasswordResetToken],
  migrations: [join(__dirname, 'migrations', '*.js')],
  synchronize: false,
  ssl: process.env.ENV === 'production' ? true : false,
});
