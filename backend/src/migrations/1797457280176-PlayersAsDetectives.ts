import { MigrationInterface, QueryRunner } from 'typeorm';

export class PlayersAsDetectives1797457280176 implements MigrationInterface {
  name = 'PlayersAsDetectives1797457280176';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "FK_68d08bcf27ac1709d91b57fa868"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "uq_player_character"`,
    );
    await queryRunner.query(
      `CREATE TABLE "detectives" ("id" SERIAL NOT NULL, "slug" character varying(50) NOT NULL, "name" character varying(50) NOT NULL, "description" character varying(255) NOT NULL, "color" character varying(7) NOT NULL, CONSTRAINT "uq_detectives_slug" UNIQUE ("slug"), CONSTRAINT "PK_c97fc5814be3a0694760a13659e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP COLUMN "character_card_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP COLUMN "was_pulled_to_place"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD "detective_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "uq_player_detective" UNIQUE ("game_id", "detective_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "FK_72e8060a34943aac93051036cc0" FOREIGN KEY ("detective_id") REFERENCES "detectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "FK_72e8060a34943aac93051036cc0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "uq_player_detective"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP COLUMN "detective_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD "was_pulled_to_place" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD "character_card_id" integer NOT NULL`,
    );
    await queryRunner.query(`DROP TABLE "detectives"`);
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "uq_player_character" UNIQUE ("game_id", "character_card_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "FK_68d08bcf27ac1709d91b57fa868" FOREIGN KEY ("character_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
