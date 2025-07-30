import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class UpdateUsuarioTable1672531600000 implements MigrationInterface {
    name = 'UpdateUsuarioTable1672531600000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Criar foreign key para setor (a tabela usuario já foi criada na migração anterior)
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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign key
        const table = await queryRunner.getTable("usuario");
        const foreignKey = table!.foreignKeys.find(fk => fk.columnNames.indexOf("cod_setor") !== -1);
        if (foreignKey) {
            await queryRunner.dropForeignKey("usuario", foreignKey);
        }
    }
}
