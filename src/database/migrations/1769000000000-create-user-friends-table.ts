import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUserFriendsTable1769000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "user_friends" (
        "user_id" UUID NOT NULL,
        "friend_id" UUID NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY ("user_id", "friend_id"),
        CONSTRAINT "fk_user_friends_user" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_user_friends_friend" FOREIGN KEY ("friend_id") REFERENCES "user"("id") ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS "user_friends";
    `);
  }
}
