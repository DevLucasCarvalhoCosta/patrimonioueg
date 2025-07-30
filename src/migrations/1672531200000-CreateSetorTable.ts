import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateSetorTable1672531200000 implements MigrationInterface {
    name = 'CreateSetorTable1672531200000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "setor",
                columns: [
                    {
                        name: "cod_setor",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "nome_setor",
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
                        name: "sigla",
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
                        name: "IDX_SETOR_NOME",
                        columnNames: ["nome_setor"],
                        isUnique: true,
                    },
                    {
                        name: "IDX_SETOR_SIGLA",
                        columnNames: ["sigla"],
                    },
                ],
            }),
            true
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("setor");
    }
}
