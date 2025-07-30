import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateBemTable1672531500000 implements MigrationInterface {
    name = 'CreateBemTable1672531500000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "bem",
                columns: [
                    {
                        name: "cod_bem",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "numero_patrimonio",
                        type: "varchar",
                        length: "50",
                        isNullable: false,
                        isUnique: true,
                    },
                    {
                        name: "nome_bem",
                        type: "varchar",
                        length: "200",
                        isNullable: false,
                    },
                    {
                        name: "descricao",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "marca",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "modelo",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "numero_serie",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "valor_aquisicao",
                        type: "decimal",
                        precision: 10,
                        scale: 2,
                        isNullable: true,
                    },
                    {
                        name: "data_aquisicao",
                        type: "date",
                        isNullable: true,
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "50",
                        default: "'ativo'",
                    },
                    {
                        name: "estado_conservacao",
                        type: "varchar",
                        length: "50",
                        default: "'bom'",
                    },
                    {
                        name: "observacoes",
                        type: "varchar",
                        length: "255",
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
                    {
                        name: "tipo_bem",
                        type: "varchar",
                        length: "50",
                        isNullable: false,
                    },
                    {
                        name: "cod_local",
                        type: "int",
                        isNullable: false,
                    },
                    {
                        name: "cod_categoria",
                        type: "int",
                        isNullable: false,
                    },
                    // Campos específicos para BemTangivel
                    {
                        name: "peso",
                        type: "decimal",
                        precision: 8,
                        scale: 2,
                        isNullable: true,
                    },
                    {
                        name: "cor",
                        type: "varchar",
                        length: "50",
                        isNullable: true,
                    },
                    {
                        name: "material",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "dimensoes",
                        type: "varchar",
                        length: "200",
                        isNullable: true,
                    },
                    {
                        name: "movimentavel",
                        type: "boolean",
                        isNullable: true,
                        default: true,
                    },
                    {
                        name: "fornecedor",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "numero_nota_fiscal",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "data_garantia",
                        type: "date",
                        isNullable: true,
                    },
                    {
                        name: "taxa_depreciacao",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true,
                    },
                    // Campos específicos para BemIntangivel
                    {
                        name: "tipo_licenca",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "data_vencimento_licenca",
                        type: "date",
                        isNullable: true,
                    },
                    {
                        name: "versao",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "desenvolvedor",
                        type: "varchar",
                        length: "200",
                        isNullable: true,
                    },
                    {
                        name: "chave_licenca",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "numero_usuarios_licenciados",
                        type: "int",
                        isNullable: true,
                    },
                    {
                        name: "plataforma",
                        type: "varchar",
                        length: "100",
                        isNullable: true,
                    },
                    {
                        name: "requisitos_sistema",
                        type: "varchar",
                        length: "200",
                        isNullable: true,
                    },
                    {
                        name: "renovacao_automatica",
                        type: "boolean",
                        isNullable: true,
                        default: false,
                    },
                    {
                        name: "valor_renovacao",
                        type: "decimal",
                        precision: 10,
                        scale: 2,
                        isNullable: true,
                    },
                ],
                indices: [
                    {
                        name: "IDX_BEM_NUMERO_PATRIMONIO",
                        columnNames: ["numero_patrimonio"],
                        isUnique: true,
                    },
                    {
                        name: "IDX_BEM_STATUS",
                        columnNames: ["status"],
                    },
                    {
                        name: "IDX_BEM_TIPO",
                        columnNames: ["tipo_bem"],
                    },
                    {
                        name: "IDX_BEM_LOCAL",
                        columnNames: ["cod_local"],
                    },
                    {
                        name: "IDX_BEM_CATEGORIA",
                        columnNames: ["cod_categoria"],
                    },
                ],
            }),
            true
        );

        // Foreign Key para Local
        await queryRunner.createForeignKey(
            "bem",
            new TableForeignKey({
                columnNames: ["cod_local"],
                referencedColumnNames: ["cod_local"],
                referencedTableName: "local",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        // Foreign Key para Categoria
        await queryRunner.createForeignKey(
            "bem",
            new TableForeignKey({
                columnNames: ["cod_categoria"],
                referencedColumnNames: ["cod_categoria"],
                referencedTableName: "categoria",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const table = await queryRunner.getTable("bem");
        
        // Drop foreign keys
        const localForeignKey = table!.foreignKeys.find(fk => fk.columnNames.indexOf("cod_local") !== -1);
        if (localForeignKey) {
            await queryRunner.dropForeignKey("bem", localForeignKey);
        }

        const categoriaForeignKey = table!.foreignKeys.find(fk => fk.columnNames.indexOf("cod_categoria") !== -1);
        if (categoriaForeignKey) {
            await queryRunner.dropForeignKey("bem", categoriaForeignKey);
        }

        await queryRunner.dropTable("bem");
    }
}
