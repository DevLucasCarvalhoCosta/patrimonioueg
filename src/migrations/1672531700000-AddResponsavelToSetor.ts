import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from "typeorm";

export class AddResponsavelToSetor1672531700000 implements MigrationInterface {
    name = 'AddResponsavelToSetor1672531700000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Adicionar coluna id_responsavel
        await queryRunner.addColumn("setor", new TableColumn({
            name: "id_responsavel",
            type: "int",
            isNullable: true,
        }));

        // Criar foreign key para usuario
        await queryRunner.createForeignKey(
            "setor",
            new TableForeignKey({
                columnNames: ["id_responsavel"],
                referencedColumnNames: ["id_usuario"],
                referencedTableName: "usuario",
                onDelete: "SET NULL",
                onUpdate: "CASCADE",
            })
        );

        // Criar índice para performance
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS IDX_SETOR_RESPONSAVEL ON setor(id_responsavel);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop índice
        await queryRunner.query(`
            DROP INDEX IF EXISTS IDX_SETOR_RESPONSAVEL;
        `);

        // Drop foreign key
        const table = await queryRunner.getTable("setor");
        const foreignKey = table!.foreignKeys.find(fk => fk.columnNames.indexOf("id_responsavel") !== -1);
        if (foreignKey) {
            await queryRunner.dropForeignKey("setor", foreignKey);
        }

        // Drop coluna
        await queryRunner.dropColumn("setor", "id_responsavel");
    }
}
