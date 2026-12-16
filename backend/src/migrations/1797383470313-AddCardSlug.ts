import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCardSlug1797383470313 implements MigrationInterface {
  name = 'AddCardSlug1797383470313';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "cards" ADD "slug" character varying(50) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" ADD CONSTRAINT "uq_cards_slug" UNIQUE ("slug")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "cards" DROP CONSTRAINT "uq_cards_slug"`,
    );
    await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "slug"`);
  }
}
