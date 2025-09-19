import { MigrationInterface, QueryRunner } from "typeorm";

export class AdjustUniqueIndexesForSoftDelete1737225800000 implements MigrationInterface {
    name = 'AdjustUniqueIndexesForSoftDelete1737225800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Categoria: drop old unique indexes and recreate as partial unique (only when ativo = true)
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_CATEGORIA_NOME"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_CATEGORIA_CODIGO"`);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_CATEGORIA_NOME_ACTIVE"
            ON "categoria" ("nome_categoria")
            WHERE "ativo" = true
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_CATEGORIA_CODIGO_ACTIVE"
            ON "categoria" ("codigo_categoria")
            WHERE "ativo" = true
        `);

        // Setor: drop old unique index on nome_setor and recreate as partial unique (only when ativo = true)
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_SETOR_NOME"`);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_SETOR_NOME_ACTIVE"
            ON "setor" ("nome_setor")
            WHERE "ativo" = true
        `);

        // Local: drop old unique index on nome_local and recreate as partial unique (only when ativo = true)
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_LOCAL_NOME"`);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_LOCAL_NOME_ACTIVE"
            ON "local" ("nome_local")
            WHERE "ativo" = true
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Categoria: drop partial unique and recreate original unique indexes
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_CATEGORIA_NOME_ACTIVE"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_CATEGORIA_CODIGO_ACTIVE"`);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_CATEGORIA_NOME"
            ON "categoria" ("nome_categoria")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_CATEGORIA_CODIGO"
            ON "categoria" ("codigo_categoria")
        `);

        // Setor: drop partial unique and recreate original unique index
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_SETOR_NOME_ACTIVE"`);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_SETOR_NOME"
            ON "setor" ("nome_setor")
        `);

        // Local: drop partial unique and recreate original unique index
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_LOCAL_NOME_ACTIVE"`);
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "IDX_LOCAL_NOME"
            ON "local" ("nome_local")
        `);
    }
}
