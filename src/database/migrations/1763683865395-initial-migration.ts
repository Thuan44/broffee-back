import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1763683865395 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE users (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                email VARCHAR(255) UNIQUE NOT NULL,
                username VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
            )
        `);
    await queryRunner.query(`
            CREATE TABLE coffees (
                id BIGINT PRIMARY KEY AUTO_INCREMENT,
                title VARCHAR(255) NOT NULL,
                location VARCHAR(255) NOT NULL,
                date DATE NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
            )
        `);
    await queryRunner.query(`
            CREATE TABLE themes (
                id BIGINT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) UNIQUE NOT NULL,
                slug VARCHAR(255) UNIQUE NOT NULL,
            )
        `);
    await queryRunner.query(`
            CREATE TABLE coffee_themes (
                coffee_id BIGINT NOT NULL,
                theme_id BIGINT NOT NULL,
                PRIMARY KEY (coffee_id, theme_id),
            )
        `);
    await queryRunner.query(`
            CREATE TABLE coffee_users (
                coffee_id BIGINT NOT NULL,
                user_id UUID NOT NULL,
                PRIMARY KEY (coffee_id, user_id),
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE users;
        `);
    await queryRunner.query(`
            DROP TABLE coffees;
        `);
    await queryRunner.query(`
            DROP TABLE themes;
        `);
    await queryRunner.query(`
            DROP TABLE coffee_themes;
        `);
    await queryRunner.query(`
            DROP TABLE coffee_users;
        `);
  }
}
