import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSenhaTemporariaFields1735689700000 implements MigrationInterface {
    name = 'AddSenhaTemporariaFields1735689700000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "usuario" 
            ADD COLUMN "senha_temporaria" boolean NOT NULL DEFAULT true
        `);
        
        await queryRunner.query(`
            ALTER TABLE "usuario" 
            ADD COLUMN "primeiro_login" timestamp NULL
        `);

        // Marcar usuários existentes como não tendo senha temporária
        await queryRunner.query(`
            UPDATE "usuario" 
            SET "senha_temporaria" = false 
            WHERE "id_usuario" IS NOT NULL
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "usuario" DROP COLUMN "primeiro_login"`);
        await queryRunner.query(`ALTER TABLE "usuario" DROP COLUMN "senha_temporaria"`);
    }
}
