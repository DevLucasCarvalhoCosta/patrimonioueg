import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateTransferenciaBemTable1725531900000 implements MigrationInterface {
    name = 'CreateTransferenciaBemTable1725531900000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "transferencia_bem",
                columns: [
                    {
                        name: "cod_transferencia",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "cod_bem",
                        type: "int",
                        isNullable: false,
                    },
                    {
                        name: "cod_local_origem",
                        type: "int",
                        isNullable: false,
                    },
                    {
                        name: "cod_local_destino",
                        type: "int",
                        isNullable: false,
                    },
                    {
                        name: "id_usuario_solicitante",
                        type: "int",
                        isNullable: false,
                    },
                    {
                        name: "id_usuario_aprovador",
                        type: "int",
                        isNullable: true,
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "20",
                        default: "'pendente'",
                    },
                    {
                        name: "motivo",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "observacoes_origem",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "observacoes_destino",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "observacoes_aprovacao",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "estado_conservacao_origem",
                        type: "varchar",
                        length: "50",
                        isNullable: true,
                    },
                    {
                        name: "estado_conservacao_destino",
                        type: "varchar",
                        length: "50",
                        isNullable: true,
                    },
                    {
                        name: "data_solicitacao",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                    },
                    {
                        name: "data_aprovacao",
                        type: "timestamp",
                        isNullable: true,
                    },
                    {
                        name: "data_execucao",
                        type: "timestamp",
                        isNullable: true,
                    },
                    {
                        name: "data_cancelamento",
                        type: "timestamp",
                        isNullable: true,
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
                        name: "IDX_TRANSFERENCIA_BEM",
                        columnNames: ["cod_bem"],
                    },
                    {
                        name: "IDX_TRANSFERENCIA_STATUS",
                        columnNames: ["status"],
                    },
                    {
                        name: "IDX_TRANSFERENCIA_DATA_SOLICITACAO",
                        columnNames: ["data_solicitacao"],
                    },
                    {
                        name: "IDX_TRANSFERENCIA_LOCAL_ORIGEM",
                        columnNames: ["cod_local_origem"],
                    },
                    {
                        name: "IDX_TRANSFERENCIA_LOCAL_DESTINO",
                        columnNames: ["cod_local_destino"],
                    },
                    {
                        name: "IDX_TRANSFERENCIA_USUARIO_SOLICITANTE",
                        columnNames: ["id_usuario_solicitante"],
                    },
                ],
            }),
            true
        );

        // Foreign Keys
        await queryRunner.createForeignKey(
            "transferencia_bem",
            new TableForeignKey({
                columnNames: ["cod_bem"],
                referencedColumnNames: ["cod_bem"],
                referencedTableName: "bem",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "transferencia_bem",
            new TableForeignKey({
                columnNames: ["cod_local_origem"],
                referencedColumnNames: ["cod_local"],
                referencedTableName: "local",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "transferencia_bem",
            new TableForeignKey({
                columnNames: ["cod_local_destino"],
                referencedColumnNames: ["cod_local"],
                referencedTableName: "local",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "transferencia_bem",
            new TableForeignKey({
                columnNames: ["id_usuario_solicitante"],
                referencedColumnNames: ["id_usuario"],
                referencedTableName: "usuario",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "transferencia_bem",
            new TableForeignKey({
                columnNames: ["id_usuario_aprovador"],
                referencedColumnNames: ["id_usuario"],
                referencedTableName: "usuario",
                onDelete: "SET NULL",
                onUpdate: "CASCADE",
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const table = await queryRunner.getTable("transferencia_bem");
        
        // Drop foreign keys
        const foreignKeys = table!.foreignKeys;
        for (const foreignKey of foreignKeys) {
            await queryRunner.dropForeignKey("transferencia_bem", foreignKey);
        }

        await queryRunner.dropTable("transferencia_bem");
    }
}
