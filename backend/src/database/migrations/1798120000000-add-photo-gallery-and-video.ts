import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPhotoGalleryAndVideo1798120000000 implements MigrationInterface {
  name = "AddPhotoGalleryAndVideo1798120000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of ["pets", "products"]) {
      await queryRunner.query(`
        ALTER TABLE "${table}"
        ADD COLUMN IF NOT EXISTS "gallery" TEXT[] NOT NULL DEFAULT '{}',
        ADD COLUMN IF NOT EXISTS "video_url" VARCHAR
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of ["pets", "products"]) {
      await queryRunner.query(`
        ALTER TABLE "${table}"
        DROP COLUMN "gallery",
        DROP COLUMN "video_url"
      `);
    }
  }
}
