import { MigrationInterface, QueryRunner } from 'typeorm';

export class GameEventsAndPresence1797527215399 implements MigrationInterface {
  name = 'GameEventsAndPresence1797527215399';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."game_event_type" AS ENUM('game_started', 'turn_started', 'turn_skipped', 'dice_rolled', 'moved', 'entered_place', 'suggestion_made', 'refutation_passed', 'card_shown', 'nobody_refuted', 'accusation_made', 'player_left', 'game_finished')`,
    );
    await queryRunner.query(
      `CREATE TABLE "game_events" ("id" SERIAL NOT NULL, "game_id" integer NOT NULL, "turn_number" integer NOT NULL, "type" "public"."game_event_type" NOT NULL, "actor_player_id" integer, "payload" jsonb NOT NULL DEFAULT '{}', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_250946158c7913ba536add1e602" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_game_events_game" ON "game_events"  ("game_id", "id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD "left_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_events" ADD CONSTRAINT "FK_5e9c9173e6d21d06023146b42e3" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_events" ADD CONSTRAINT "FK_1b7da82793af556d36b22f25c1e" FOREIGN KEY ("actor_player_id") REFERENCES "game_players"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "game_events" DROP CONSTRAINT "FK_1b7da82793af556d36b22f25c1e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_events" DROP CONSTRAINT "FK_5e9c9173e6d21d06023146b42e3"`,
    );
    await queryRunner.query(`ALTER TABLE "game_players" DROP COLUMN "left_at"`);
    await queryRunner.query(`DROP INDEX "public"."idx_game_events_game"`);
    await queryRunner.query(`DROP TABLE "game_events"`);
    await queryRunner.query(`DROP TYPE "public"."game_event_type"`);
  }
}
