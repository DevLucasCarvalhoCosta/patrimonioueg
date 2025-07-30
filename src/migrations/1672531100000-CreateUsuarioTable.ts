import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateUsuarioTable1672531100000 implements MigrationInterface {
    name = 'CreateUsuarioTable1672531100000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "usuario",
                columns: [
                    {
                        name: "id_usuario",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "nome",
                        type: "varchar",
                        length: "200",
                        isNullable: false,
                    },
                    {
                        name: "cargo",
                        type: "varchar",
                        length: "100",
                        isNullable: false,
                    },
                    {
                        name: "email",
                        type: "varchar",
                        length: "150",
                        isNullable: false,
                        isUnique: true,
                    },
                    {
                        name: "senha",
                        type: "varchar",
                        length: "255",
                        isNullable: false,
                    },
                    {
                        name: "telefone",
                        type: "varchar",
                        length: "20",
                        isNullable: true,
                    },
                    {
                        name: "perfil",
                        type: "varchar",
                        length: "20",
                        default: "'local'",
                        isNullable: false,
                    },
                    {
                        name: "cod_setor",
                        type: "int",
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
                    },
                ],
            }),
            true
        );

        // Criar índices
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS IDX_USUARIO_EMAIL ON usuario(email);
            CREATE INDEX IF NOT EXISTS IDX_USUARIO_SETOR ON usuario(cod_setor);
            CREATE INDEX IF NOT EXISTS IDX_USUARIO_PERFIL ON usuario(perfil);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("usuario");
    }
}
