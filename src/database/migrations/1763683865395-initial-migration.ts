import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1763683865395 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
        `);
    await queryRunner.query(`
            CREATE TYPE "user_role_enum" AS ENUM ('USER', 'ADMIN');
        `);
    await queryRunner.query(`
            CREATE TABLE "user" (
                "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                "email" VARCHAR(255) UNIQUE NOT NULL,
                "username" VARCHAR(255) UNIQUE NOT NULL,
                "password" VARCHAR(255) NOT NULL,
                "roles" "user_role_enum" NOT NULL DEFAULT 'USER',
                "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "theme" (
                "id" BIGSERIAL PRIMARY KEY,
                "name" VARCHAR(255) UNIQUE NOT NULL,
                "slug" VARCHAR(255) UNIQUE NOT NULL
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "coffee" (
                "id" BIGSERIAL PRIMARY KEY,
                "title" VARCHAR(255) NOT NULL DEFAULT 'Café quelconque',
                "location" VARCHAR(255) NOT NULL,
                "date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "start_time" TIME NOT NULL DEFAULT '00:00:00',
                "end_time" TIME NOT NULL DEFAULT '23:59:59',
                "summary" VARCHAR(255) NOT NULL,
                "complete_note" TEXT,
                "rating" INTEGER,
                "image" VARCHAR(255),
                "user_one_id" UUID NOT NULL,
                "user_two_id" UUID NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT "fk_coffee_user_one" FOREIGN KEY ("user_one_id") REFERENCES "user"("id") ON DELETE CASCADE,
                CONSTRAINT "fk_coffee_user_two" FOREIGN KEY ("user_two_id") REFERENCES "user"("id") ON DELETE CASCADE
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "coffee_theme" (
                "coffee_id" BIGINT NOT NULL,
                "theme_id" BIGINT NOT NULL,
                PRIMARY KEY ("coffee_id", "theme_id"),
                CONSTRAINT "fk_coffee_theme_coffee" FOREIGN KEY ("coffee_id") REFERENCES "coffee"("id") ON DELETE CASCADE,
                CONSTRAINT "fk_coffee_theme_theme" FOREIGN KEY ("theme_id") REFERENCES "theme"("id") ON DELETE CASCADE
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE IF EXISTS "coffee_theme";
        `);
    await queryRunner.query(`
            DROP TABLE IF EXISTS "coffee";
        `);
    await queryRunner.query(`
            DROP TABLE IF EXISTS "theme";
        `);
    await queryRunner.query(`
            DROP TABLE IF EXISTS "user";
        `);
    await queryRunner.query(`
            DROP TYPE IF EXISTS "user_role_enum";
        `);
  }
}
