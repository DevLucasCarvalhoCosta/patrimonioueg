import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";

export class CreateImportacaoBemItemTable1732994500000 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Criar tabela importacao_bem_item
        await queryRunner.createTable(
            new Table({
                name: "importacao_bem_item",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                        generationStrategy: "uuid",
                        default: "gen_random_uuid()"
                    },
                    {
                        name: "importacao_id",
                        type: "uuid"
                    },
                    {
                        name: "row_index",
                        type: "int"
                    },
                    // Campos extraídos do PDF
                    {
                        name: "local_nome",
                        type: "varchar",
                        length: "255",
                        isNullable: true
                    },
                    {
                        name: "descricao",
                        type: "varchar",
                        length: "500",
                        isNullable: true
                    },
                    {
                        name: "especie",
                        type: "varchar",
                        length: "100",
                        isNullable: true
                    },
                    {
                        name: "classe",
                        type: "varchar",
                        length: "200",
                        isNullable: true
                    },
                    {
                        name: "numero_patrimonio",
                        type: "varchar",
                        length: "50",
                        isNullable: true
                    },
                    {
                        name: "numero_serie",
                        type: "varchar",
                        length: "100",
                        isNullable: true
                    },
                    {
                        name: "marca",
                        type: "varchar",
                        length: "100",
                        isNullable: true
                    },
                    {
                        name: "estado_conservacao",
                        type: "varchar",
                        length: "50",
                        isNullable: true
                    },
                    {
                        name: "valor_atual_raw",
                        type: "varchar",
                        length: "50",
                        isNullable: true
                    },
                    {
                        name: "valor_aquisicao_raw",
                        type: "varchar",
                        length: "50",
                        isNullable: true
                    },
                    {
                        name: "valor_atual",
                        type: "decimal",
                        precision: 14,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "valor_aquisicao",
                        type: "decimal",
                        precision: 14,
                        scale: 2,
                        isNullable: true
                    },
                    // Campos de normalização
                    {
                        name: "cod_categoria",
                        type: "int",
                        isNullable: true
                    },
                    {
                        name: "cod_local",
                        type: "int",
                        isNullable: true
                    },
                    {
                        name: "status",
                        type: "enum",
                        enum: ["PENDING", "READY", "DUPLICATE", "ERROR", "CREATED"],
                        default: "'PENDING'"
                    },
                    {
                        name: "mensagem_erro",
                        type: "text",
                        isNullable: true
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

        // Criar foreign key para importacao_bem
        await queryRunner.createForeignKey(
            "importacao_bem_item",
            new TableForeignKey({
                columnNames: ["importacao_id"],
                referencedColumnNames: ["id"],
                referencedTableName: "importacao_bem",
                onDelete: "CASCADE"
            })
        );

        // Criar índices para otimizar consultas
        await queryRunner.createIndex(
            "importacao_bem_item",
            new TableIndex({
                name: "IDX_importacao_bem_item_import_row",
                columnNames: ["importacao_id", "row_index"]
            })
        );

        await queryRunner.createIndex(
            "importacao_bem_item",
            new TableIndex({
                name: "IDX_importacao_bem_item_patrimonio",
                columnNames: ["numero_patrimonio"]
            })
        );

        await queryRunner.createIndex(
            "importacao_bem_item",
            new TableIndex({
                name: "IDX_importacao_bem_item_status",
                columnNames: ["status"]
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("importacao_bem_item");
    }
}
