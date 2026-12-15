import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1797356009712 implements MigrationInterface {
  name = 'InitialSchema1797356009712';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."card_type" AS ENUM('suspect', 'weapon', 'place')`,
    );
    await queryRunner.query(
      `CREATE TABLE "cards" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "type" "public"."card_type" NOT NULL, "color" character varying(7), CONSTRAINT "uq_cards_name_type" UNIQUE ("name", "type"), CONSTRAINT "PK_5f3269634705fdff4a9935860fc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "player_hands" ("game_player_id" integer NOT NULL, "card_id" integer NOT NULL, "game_id" integer NOT NULL, CONSTRAINT "uq_card_per_game" UNIQUE ("game_id", "card_id"), CONSTRAINT "PK_6b764fba0838adbe42bac7a2dbe" PRIMARY KEY ("game_player_id", "card_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" SERIAL NOT NULL, "username" character varying NOT NULL, "email" character varying, "password_hash" character varying, "is_guest" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "uq_users_email" UNIQUE ("email"), CONSTRAINT "uq_users_username" UNIQUE ("username"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "game_players" ("id" SERIAL NOT NULL, "game_id" integer NOT NULL, "user_id" integer NOT NULL, "character_card_id" integer NOT NULL, "turn_order" integer NOT NULL, "current_place_card_id" integer, "pos_x" integer, "pos_y" integer, "was_pulled_to_place" boolean NOT NULL DEFAULT false, "is_eliminated" boolean NOT NULL DEFAULT false, "last_seen_at" TIMESTAMP WITH TIME ZONE, "joined_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "uq_player_turn" UNIQUE ("game_id", "turn_order"), CONSTRAINT "uq_player_character" UNIQUE ("game_id", "character_card_id"), CONSTRAINT "uq_player_user" UNIQUE ("game_id", "user_id"), CONSTRAINT "PK_a99af25a1c97122f04ba778197c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "game_solutions" ("game_id" integer NOT NULL, "suspect_card_id" integer NOT NULL, "weapon_card_id" integer NOT NULL, "place_card_id" integer NOT NULL, CONSTRAINT "PK_1cd6366ef364df2f75db3bbed00" PRIMARY KEY ("game_id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."game_status" AS ENUM('waiting', 'in_progress', 'finished', 'cancelled')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."turn_phase" AS ENUM('rolling', 'moving', 'in_place', 'waiting_refutation', 'ending')`,
    );
    await queryRunner.query(
      `CREATE TABLE "games" ("id" SERIAL NOT NULL, "code" character varying(8) NOT NULL, "status" "public"."game_status" NOT NULL DEFAULT 'waiting', "host_user_id" integer NOT NULL, "max_players" integer NOT NULL DEFAULT '6', "current_turn_number" integer NOT NULL DEFAULT '0', "current_turn_player_id" integer, "turn_phase" "public"."turn_phase" NOT NULL DEFAULT 'rolling', "dice_value" integer, "pending_responder_player_id" integer, "winner_player_id" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "started_at" TIMESTAMP WITH TIME ZONE, "finished_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "uq_games_code" UNIQUE ("code"), CONSTRAINT "PK_c9b16b62917b5595af982d66337" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "accusations" ("id" SERIAL NOT NULL, "game_id" integer NOT NULL, "game_player_id" integer NOT NULL, "turn_number" integer NOT NULL, "suspect_card_id" integer NOT NULL, "weapon_card_id" integer NOT NULL, "place_card_id" integer NOT NULL, "is_correct" boolean NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_ede47e0d2315581325218ea1d14" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."note_mark" AS ENUM('unknown', 'has_card', 'suspect')`,
    );
    await queryRunner.query(
      `CREATE TABLE "player_notes" ("game_player_id" integer NOT NULL, "card_id" integer NOT NULL, "mark" "public"."note_mark" NOT NULL DEFAULT 'unknown', "custom_note" character varying(100), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_89deb5c7f3142a088189f9b5e5b" PRIMARY KEY ("game_player_id", "card_id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."response_result" AS ENUM('passed', 'showed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "suggestion_responses" ("suggestion_id" integer NOT NULL, "response_order" integer NOT NULL, "responder_player_id" integer NOT NULL, "result" "public"."response_result" NOT NULL, "shown_card_id" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "uq_response_responder" UNIQUE ("suggestion_id", "responder_player_id"), CONSTRAINT "PK_077c25bef9c51d0c4f75177f018" PRIMARY KEY ("suggestion_id", "response_order"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "suggestions" ("id" SERIAL NOT NULL, "game_id" integer NOT NULL, "game_player_id" integer NOT NULL, "turn_number" integer NOT NULL, "suspect_card_id" integer NOT NULL, "weapon_card_id" integer NOT NULL, "place_card_id" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_745bbcb037ac379969b5fc7b352" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_suggestions_game_turn" ON "suggestions"  ("game_id", "turn_number") `,
    );
    await queryRunner.query(
      `ALTER TABLE "player_hands" ADD CONSTRAINT "FK_8958b822609e69e07a89f07273c" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_hands" ADD CONSTRAINT "FK_85777872bd733cdbdaa11e0193f" FOREIGN KEY ("game_player_id") REFERENCES "game_players"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_hands" ADD CONSTRAINT "FK_96d19e8526df0f1520c949f9776" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "FK_67b26bf4c76bd09a206d504824b" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "FK_b9adcb616544097a980720bbcc6" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "FK_68d08bcf27ac1709d91b57fa868" FOREIGN KEY ("character_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" ADD CONSTRAINT "FK_e2d6c42ec1558f5e55dd0d197f7" FOREIGN KEY ("current_place_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" ADD CONSTRAINT "FK_1cd6366ef364df2f75db3bbed00" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" ADD CONSTRAINT "FK_d125e6bb5bf836883db5d887fa4" FOREIGN KEY ("suspect_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" ADD CONSTRAINT "FK_d28f486354ef0081142cb44b01e" FOREIGN KEY ("weapon_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" ADD CONSTRAINT "FK_74e53d42613d3f0b12b98f6a415" FOREIGN KEY ("place_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" ADD CONSTRAINT "FK_53bb2bcad56510a30522e79a38c" FOREIGN KEY ("host_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" ADD CONSTRAINT "FK_83093b70f833aeba4cb2acfce93" FOREIGN KEY ("current_turn_player_id") REFERENCES "game_players"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" ADD CONSTRAINT "FK_ee617e6f3d09e9a178971cacf4c" FOREIGN KEY ("pending_responder_player_id") REFERENCES "game_players"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" ADD CONSTRAINT "FK_3d50977390a7feec86b1161a827" FOREIGN KEY ("winner_player_id") REFERENCES "game_players"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" ADD CONSTRAINT "FK_0b916d34a22134042f4709eb787" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" ADD CONSTRAINT "FK_6a3ad93f353a170870cbf1727da" FOREIGN KEY ("game_player_id") REFERENCES "game_players"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" ADD CONSTRAINT "FK_7e8bb05ac4a65165e4894bc5b09" FOREIGN KEY ("suspect_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" ADD CONSTRAINT "FK_a6a68a1c385abe3e247bed3d5b5" FOREIGN KEY ("weapon_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" ADD CONSTRAINT "FK_c65ba250edc5eccf1a14c1d9abf" FOREIGN KEY ("place_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_notes" ADD CONSTRAINT "FK_2b8a56e413e0b5efd087fef12ce" FOREIGN KEY ("game_player_id") REFERENCES "game_players"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_notes" ADD CONSTRAINT "FK_9e97198e4ae506949558d666336" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestion_responses" ADD CONSTRAINT "FK_1f1377d239ec3e108f465e117b5" FOREIGN KEY ("suggestion_id") REFERENCES "suggestions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestion_responses" ADD CONSTRAINT "FK_860cc80a8e80a18c00b9c26eb8f" FOREIGN KEY ("responder_player_id") REFERENCES "game_players"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestion_responses" ADD CONSTRAINT "FK_b3cd0a80c270ff9962fdd11218a" FOREIGN KEY ("shown_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" ADD CONSTRAINT "FK_b1c1e203c5449113b4e8a226410" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" ADD CONSTRAINT "FK_2e59ea81f338fa8bc7646db63f1" FOREIGN KEY ("game_player_id") REFERENCES "game_players"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" ADD CONSTRAINT "FK_28b8da5baa787b64fedc0055515" FOREIGN KEY ("suspect_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" ADD CONSTRAINT "FK_72cbb920c88df66c115df06ac22" FOREIGN KEY ("weapon_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" ADD CONSTRAINT "FK_c91ed757d5f002c0aa32a9cf76b" FOREIGN KEY ("place_card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "suggestions" DROP CONSTRAINT "FK_c91ed757d5f002c0aa32a9cf76b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" DROP CONSTRAINT "FK_72cbb920c88df66c115df06ac22"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" DROP CONSTRAINT "FK_28b8da5baa787b64fedc0055515"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" DROP CONSTRAINT "FK_2e59ea81f338fa8bc7646db63f1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestions" DROP CONSTRAINT "FK_b1c1e203c5449113b4e8a226410"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestion_responses" DROP CONSTRAINT "FK_b3cd0a80c270ff9962fdd11218a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestion_responses" DROP CONSTRAINT "FK_860cc80a8e80a18c00b9c26eb8f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suggestion_responses" DROP CONSTRAINT "FK_1f1377d239ec3e108f465e117b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_notes" DROP CONSTRAINT "FK_9e97198e4ae506949558d666336"`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_notes" DROP CONSTRAINT "FK_2b8a56e413e0b5efd087fef12ce"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" DROP CONSTRAINT "FK_c65ba250edc5eccf1a14c1d9abf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" DROP CONSTRAINT "FK_a6a68a1c385abe3e247bed3d5b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" DROP CONSTRAINT "FK_7e8bb05ac4a65165e4894bc5b09"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" DROP CONSTRAINT "FK_6a3ad93f353a170870cbf1727da"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accusations" DROP CONSTRAINT "FK_0b916d34a22134042f4709eb787"`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" DROP CONSTRAINT "FK_3d50977390a7feec86b1161a827"`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" DROP CONSTRAINT "FK_ee617e6f3d09e9a178971cacf4c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" DROP CONSTRAINT "FK_83093b70f833aeba4cb2acfce93"`,
    );
    await queryRunner.query(
      `ALTER TABLE "games" DROP CONSTRAINT "FK_53bb2bcad56510a30522e79a38c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" DROP CONSTRAINT "FK_74e53d42613d3f0b12b98f6a415"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" DROP CONSTRAINT "FK_d28f486354ef0081142cb44b01e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" DROP CONSTRAINT "FK_d125e6bb5bf836883db5d887fa4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_solutions" DROP CONSTRAINT "FK_1cd6366ef364df2f75db3bbed00"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "FK_e2d6c42ec1558f5e55dd0d197f7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "FK_68d08bcf27ac1709d91b57fa868"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "FK_b9adcb616544097a980720bbcc6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "game_players" DROP CONSTRAINT "FK_67b26bf4c76bd09a206d504824b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_hands" DROP CONSTRAINT "FK_96d19e8526df0f1520c949f9776"`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_hands" DROP CONSTRAINT "FK_85777872bd733cdbdaa11e0193f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_hands" DROP CONSTRAINT "FK_8958b822609e69e07a89f07273c"`,
    );
    await queryRunner.query(`DROP INDEX "public"."ix_suggestions_game_turn"`);
    await queryRunner.query(`DROP TABLE "suggestions"`);
    await queryRunner.query(`DROP TABLE "suggestion_responses"`);
    await queryRunner.query(`DROP TYPE "public"."response_result"`);
    await queryRunner.query(`DROP TABLE "player_notes"`);
    await queryRunner.query(`DROP TYPE "public"."note_mark"`);
    await queryRunner.query(`DROP TABLE "accusations"`);
    await queryRunner.query(`DROP TABLE "games"`);
    await queryRunner.query(`DROP TYPE "public"."turn_phase"`);
    await queryRunner.query(`DROP TYPE "public"."game_status"`);
    await queryRunner.query(`DROP TABLE "game_solutions"`);
    await queryRunner.query(`DROP TABLE "game_players"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "player_hands"`);
    await queryRunner.query(`DROP TABLE "cards"`);
    await queryRunner.query(`DROP TYPE "public"."card_type"`);
  }
}
