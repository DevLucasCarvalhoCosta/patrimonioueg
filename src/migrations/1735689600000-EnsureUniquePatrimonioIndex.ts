import { MigrationInterface, QueryRunner } from "typeorm";

export class EnsureUniquePatrimonioIndex1735689600000 implements MigrationInterface {
    name = 'EnsureUniquePatrimonioIndex1735689600000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Verificar se o índice único já existe
        const indexExists = await queryRunner.query(`
            SELECT COUNT(*) as count 
            FROM pg_indexes 
            WHERE tablename = 'bem' 
            AND indexname = 'IDX_bem_numero_patrimonio'
        `);
        
        if (parseInt(indexExists[0].count) === 0) {
            // Primeiro, verificar se há duplicatas e corrigi-las
            await queryRunner.query(`
                WITH duplicates AS (
                    SELECT numero_patrimonio, MIN(cod_bem) as keep_id
                    FROM bem 
                    WHERE numero_patrimonio IS NOT NULL 
                    GROUP BY numero_patrimonio 
                    HAVING COUNT(*) > 1
                )
                UPDATE bem 
                SET numero_patrimonio = numero_patrimonio || '-DUP-' || cod_bem
                WHERE cod_bem NOT IN (SELECT keep_id FROM duplicates)
                AND numero_patrimonio IN (SELECT numero_patrimonio FROM duplicates)
            `);

            // Criar o índice único
            await queryRunner.query(`
                CREATE UNIQUE INDEX "IDX_bem_numero_patrimonio" 
                ON "bem" ("numero_patrimonio")
            `);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_bem_numero_patrimonio"`);
    }
}
