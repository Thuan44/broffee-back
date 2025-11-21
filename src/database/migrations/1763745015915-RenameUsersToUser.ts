import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameUsersToUser1763745015915 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" RENAME TO "user";`);
    await queryRunner.query(`
          ALTER TABLE "coffees" 
          DROP CONSTRAINT IF EXISTS "fk_coffee_user_one",
          DROP CONSTRAINT IF EXISTS "fk_coffee_user_two";
        `);
    await queryRunner.query(`
          ALTER TABLE "coffees" 
          ADD CONSTRAINT "fk_coffee_user_one" 
          FOREIGN KEY ("user_one_id") REFERENCES "user"("id") ON DELETE CASCADE;
        `);
    await queryRunner.query(`
          ALTER TABLE "coffees" 
          ADD CONSTRAINT "fk_coffee_user_two" 
          FOREIGN KEY ("user_two_id") REFERENCES "user"("id") ON DELETE CASCADE;
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
          ALTER TABLE "coffees" 
          DROP CONSTRAINT IF EXISTS "fk_coffee_user_one",
          DROP CONSTRAINT IF EXISTS "fk_coffee_user_two";
        `);
    await queryRunner.query(`
          ALTER TABLE "coffees" 
          ADD CONSTRAINT "fk_coffee_user_one" 
          FOREIGN KEY ("user_one_id") REFERENCES "users"("id") ON DELETE CASCADE;
        `);
    await queryRunner.query(`
          ALTER TABLE "coffees" 
          ADD CONSTRAINT "fk_coffee_user_two" 
          FOREIGN KEY ("user_two_id") REFERENCES "users"("id") ON DELETE CASCADE;
        `);
    await queryRunner.query(`ALTER TABLE "user" RENAME TO "users";`);
  }
}
