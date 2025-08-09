import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddImagensToBem1672531800000 implements MigrationInterface {
    name = 'AddImagensToBem1672531800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumns('bem', [
            new TableColumn({ name: 'imagem1', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'imagem2', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'imagem3', type: 'varchar', length: '255', isNullable: true }),
        ]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('bem', 'imagem3');
        await queryRunner.dropColumn('bem', 'imagem2');
        await queryRunner.dropColumn('bem', 'imagem1');
    }
}
