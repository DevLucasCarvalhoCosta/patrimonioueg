import { MigrationInterface, QueryRunner, TableIndex } from "typeorm";

export class AddUniqueIndexToNumeroPatrimonio1732994600000 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Criar índice único para numero_patrimonio na tabela bem
        await queryRunner.createIndex(
            "bem",
            new TableIndex({
                name: "IDX_bem_numero_patrimonio_unique",
                columnNames: ["numero_patrimonio"],
                isUnique: true
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropIndex("bem", "IDX_bem_numero_patrimonio_unique");
    }
}
