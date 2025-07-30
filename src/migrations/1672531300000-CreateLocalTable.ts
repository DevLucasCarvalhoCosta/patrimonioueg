import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateLocalTable1672531300000 implements MigrationInterface {
    name = 'CreateLocalTable1672531300000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "local",
                columns: [
                    {
                        name: "cod_local",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "nome_local",
                        type: "varchar",
                        length: "100",
                        isNullable: false,
                    },
                    {
                        name: "tipo_local",
                        type: "varchar",
                        length: "50",
                        isNullable: true,
                    },
                    {
                        name: "descricao",
                        type: "varchar",
                        length: "255",
                        isNullable: true,
                    },
                    {
                        name: "andar",
                        type: "varchar",
                        length: "50",
                        isNullable: true,
                    },
                    {
                        name: "bloco",
                        type: "varchar",
                        length: "50",
                        isNullable: true,
                    },
                    {
                        name: "ativo",
                        type: "boolean",
                        default: true,
                    },
                    {
                        name: "data_criacao",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                    },
                    {
                        name: "data_atualizacao",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP",
                    },
                    {
                        name: "cod_setor",
                        type: "int",
                        isNullable: false,
                    },
                ],
                indices: [
                    {
                        name: "IDX_LOCAL_NOME",
                        columnNames: ["nome_local"],
                        isUnique: true,
                    },
                    {
                        name: "IDX_LOCAL_SETOR",
                        columnNames: ["cod_setor"],
                    },
                ],
            }),
            true
        );

        await queryRunner.createForeignKey(
            "local",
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
        const table = await queryRunner.getTable("local");
        const foreignKey = table!.foreignKeys.find(fk => fk.columnNames.indexOf("cod_setor") !== -1);
        if (foreignKey) {
            await queryRunner.dropForeignKey("local", foreignKey);
        }
        await queryRunner.dropTable("local");
    }
}
