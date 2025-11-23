import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameCoffeesToCoffee1763907247599 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.renameTable('coffees', 'coffee');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.renameTable('coffee', 'coffees');
  }
}
