import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ponto de partida fixo por detetive: o local "de casa" e a casa de rua ao
 * lado da porta dele. As colunas entram sem NOT NULL para preencher os
 * detetives que já existem; o seed mantém os mesmos valores.
 */
const STARTS: [slug: string, place: string, x: number, y: number][] = [
  ['carmesim', 'hotel', 11, 6],
  ['ambar', 'restaurante', 2, 6],
  ['safira', 'prefeitura', 20, 9],
  ['esmeralda', 'cemiterio', 2, 20],
  ['violeta', 'boate', 24, 20],
  ['prata', 'estacao', 11, 20],
];

export class DetectiveStartPositions1797459381629 implements MigrationInterface {
  name = 'DetectiveStartPositions1797459381629';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "detectives" ADD "start_place_card_id" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" ADD "start_pos_x" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" ADD "start_pos_y" integer`,
    );

    for (const [slug, place, x, y] of STARTS) {
      await queryRunner.query(
        `UPDATE "detectives"
            SET "start_place_card_id" = (SELECT "id" FROM "cards" WHERE "slug" = $2),
                "start_pos_x" = $3,
                "start_pos_y" = $4
          WHERE "slug" = $1`,
        [slug, place, x, y],
      );
    }

    await queryRunner.query(
      `ALTER TABLE "detectives" ALTER COLUMN "start_place_card_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" ALTER COLUMN "start_pos_x" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" ALTER COLUMN "start_pos_y" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" ADD CONSTRAINT "uq_detectives_start_pos" UNIQUE ("start_pos_x", "start_pos_y")`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" ADD CONSTRAINT "FK_3fa80bed35782127f0cf8c8030e" FOREIGN KEY ("start_place_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "detectives" DROP CONSTRAINT "FK_3fa80bed35782127f0cf8c8030e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" DROP CONSTRAINT "uq_detectives_start_pos"`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" DROP COLUMN "start_pos_y"`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" DROP COLUMN "start_pos_x"`,
    );
    await queryRunner.query(
      `ALTER TABLE "detectives" DROP COLUMN "start_place_card_id"`,
    );
  }
}
