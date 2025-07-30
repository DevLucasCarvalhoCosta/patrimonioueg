import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class UpdateUsuarioTable1672531600000 implements MigrationInterface {
    name = 'UpdateUsuarioTable1672531600000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Alterar a tabela usuario para adicionar novos campos e foreign key
        await queryRunner.query(`
            ALTER TABLE usuario 
            ADD COLUMN IF NOT EXISTS ativo BOOLEAN DEFAULT true,
            ADD COLUMN IF NOT EXISTS data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            ADD COLUMN IF NOT EXISTS data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);

        // Modificar campos existentes se necessário
        await queryRunner.query(`
            ALTER TABLE usuario 
            ALTER COLUMN nome TYPE VARCHAR(200),
            ALTER COLUMN cargo TYPE VARCHAR(100),
            ALTER COLUMN email TYPE VARCHAR(150),
            ALTER COLUMN senha TYPE VARCHAR(255),
            ALTER COLUMN telefone TYPE VARCHAR(20),
            ALTER COLUMN telefone DROP NOT NULL;
        `);

        // Criar foreign key para setor
        await queryRunner.createForeignKey(
            "usuario",
            new TableForeignKey({
                columnNames: ["cod_setor"],
                referencedColumnNames: ["cod_setor"],
                referencedTableName: "setor",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        // Criar índices
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS IDX_USUARIO_EMAIL ON usuario(email);
            CREATE INDEX IF NOT EXISTS IDX_USUARIO_SETOR ON usuario(cod_setor);
            CREATE INDEX IF NOT EXISTS IDX_USUARIO_PERFIL ON usuario(perfil);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign key
        const table = await queryRunner.getTable("usuario");
        const foreignKey = table!.foreignKeys.find(fk => fk.columnNames.indexOf("cod_setor") !== -1);
        if (foreignKey) {
            await queryRunner.dropForeignKey("usuario", foreignKey);
        }

        // Drop índices
        await queryRunner.query(`
            DROP INDEX IF EXISTS IDX_USUARIO_EMAIL;
            DROP INDEX IF EXISTS IDX_USUARIO_SETOR;
            DROP INDEX IF EXISTS IDX_USUARIO_PERFIL;
        `);

        // Remover colunas adicionadas
        await queryRunner.query(`
            ALTER TABLE usuario 
            DROP COLUMN IF EXISTS ativo,
            DROP COLUMN IF EXISTS data_criacao,
            DROP COLUMN IF EXISTS data_atualizacao;
        `);
    }
}
