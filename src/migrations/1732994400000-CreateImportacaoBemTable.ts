import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";

export class CreateImportacaoBemTable1732994400000 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Criar tabela importacao_bem
        await queryRunner.createTable(
            new Table({
                name: "importacao_bem",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                        generationStrategy: "uuid",
                        default: "gen_random_uuid()"
                    },
                    {
                        name: "arquivo_nome",
                        type: "varchar",
                        length: "255"
                    },
                    {
                        name: "arquivo_mime",
                        type: "varchar",
                        length: "100"
                    },
                    {
                        name: "arquivo_path",
                        type: "varchar",
                        length: "500"
                    },
                    {
                        name: "status",
                        type: "enum",
                        enum: ["PARSED", "CONFIRMED", "CANCELLED", "FAILED"],
                        default: "'PARSED'"
                    },
                    {
                        name: "total_linhas",
                        type: "int",
                        default: 0
                    },
                    {
                        name: "criadas",
                        type: "int",
                        default: 0
                    },
                    {
                        name: "ignoradas",
                        type: "int",
                        default: 0
                    },
                    {
                        name: "com_erro",
                        type: "int",
                        default: 0
                    },
                    {
                        name: "id_usuario",
                        type: "int"
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP"
                    },
                    {
                        name: "updated_at",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP"
                    }
                ]
            }),
            true
        );

        // Criar foreign key para usuario
        await queryRunner.createForeignKey(
            "importacao_bem",
            new TableForeignKey({
                columnNames: ["id_usuario"],
                referencedColumnNames: ["id_usuario"],
                referencedTableName: "usuario",
                onDelete: "CASCADE"
            })
        );

        // Criar índice composto para otimizar consultas
        await queryRunner.createIndex(
            "importacao_bem",
            new TableIndex({
                name: "IDX_importacao_bem_usuario_created",
                columnNames: ["id_usuario", "created_at"]
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("importacao_bem");
    }
}
