import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveImportacaoTables1735689600000 implements MigrationInterface {
    name = 'RemoveImportacaoTables1735689600000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Remover tabelas de importação que não serão mais usadas
        await queryRunner.query(`DROP TABLE IF EXISTS "importacao_bem_item"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "importacao_bem"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Recriar as tabelas caso seja necessário fazer rollback
        // (implementação básica - pode precisar de ajustes se quiser total compatibilidade)
        await queryRunner.query(`
            CREATE TABLE "importacao_bem" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "arquivo_nome" character varying(255) NOT NULL,
                "arquivo_mime" character varying(100) NOT NULL,
                "arquivo_path" character varying(500) NOT NULL,
                "status" character varying NOT NULL DEFAULT 'PARSED',
                "total_linhas" integer NOT NULL DEFAULT '0',
                "criadas" integer NOT NULL DEFAULT '0',
                "ignoradas" integer NOT NULL DEFAULT '0',
                "com_erro" integer NOT NULL DEFAULT '0',
                "id_usuario" integer NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT "PK_importacao_bem" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "importacao_bem_item" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "importacao_id" uuid NOT NULL,
                "row_index" integer NOT NULL,
                "local_nome" character varying(255),
                "descricao" character varying(500),
                "especie" character varying(100),
                "classe" character varying(200),
                "numero_patrimonio" character varying(50),
                "numero_serie" character varying(100),
                "marca" character varying(100),
                "estado_conservacao" character varying(50),
                "valor_atual_raw" character varying(50),
                "valor_aquisicao_raw" character varying(50),
                "valor_atual" numeric(14,2),
                "valor_aquisicao" numeric(14,2),
                "cod_categoria" integer,
                "cod_local" integer,
                "status" character varying NOT NULL DEFAULT 'PENDING',
                "mensagem_erro" text,
                "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT "PK_importacao_bem_item" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            ALTER TABLE "importacao_bem_item" 
            ADD CONSTRAINT "FK_importacao_bem_item_importacao" 
            FOREIGN KEY ("importacao_id") REFERENCES "importacao_bem"("id") 
            ON DELETE CASCADE
        `);
    }
}
