import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateCategoriaTable1672531400000 implements MigrationInterface {
    name = 'CreateCategoriaTable1672531400000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "categoria",
                columns: [
                    {
                        name: "cod_categoria",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "nome_categoria",
                        type: "varchar",
                        length: "100",
                        isNullable: false,
                    },
                    {
                        name: "descricao",
                        type: "varchar",
                        length: "255",
                        isNullable: true,
                    },
                    {
                        name: "codigo_categoria",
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
                ],
                indices: [
                    {
                        name: "IDX_CATEGORIA_NOME",
                        columnNames: ["nome_categoria"],
                        isUnique: true,
                    },
                    {
                        name: "IDX_CATEGORIA_CODIGO",
                        columnNames: ["codigo_categoria"],
                        isUnique: true,
                    },
                ],
            }),
            true
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("categoria");
    }
}
