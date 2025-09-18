import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class MoveImagesToCategoriaAndValorAtual1737225600000 implements MigrationInterface {
    name = 'MoveImagesToCategoriaAndValorAtual1737225600000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add valor_atual to bem
        await queryRunner.addColumn('bem', new TableColumn({ name: 'valor_atual', type: 'decimal', precision: 14, scale: 2, isNullable: true }));

        // Drop image columns from bem if exist
        const bemTable = await queryRunner.getTable('bem');
        for (const col of ['imagem1','imagem2','imagem3']) {
            if (bemTable?.findColumnByName(col)) {
                await queryRunner.dropColumn('bem', col);
            }
        }

        // Add 10 image columns to categoria
        const cols = [1,2,3,4,5,6,7,8,9,10].map(i => new TableColumn({ name: `imagem${i}` , type: 'varchar', length: '255', isNullable: true }));
        for (const c of cols) {
            // Only add if does not exist
            const catTable = await queryRunner.getTable('categoria');
            if (!catTable?.findColumnByName(c.name)) {
                await queryRunner.addColumn('categoria', c);
            }
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove categoria imagens
        const catTable = await queryRunner.getTable('categoria');
        for (let i = 10; i >= 1; i--) {
            const name = `imagem${i}`;
            if (catTable?.findColumnByName(name)) {
                await queryRunner.dropColumn('categoria', name);
            }
        }

        // Re-add image columns to bem
        const bemCols = [
            new TableColumn({ name: 'imagem1', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'imagem2', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'imagem3', type: 'varchar', length: '255', isNullable: true }),
        ];
        const bemTable = await queryRunner.getTable('bem');
        for (const c of bemCols) {
            if (!bemTable?.findColumnByName(c.name)) {
                await queryRunner.addColumn('bem', c);
            }
        }

        // Drop valor_atual from bem
        const bemTable2 = await queryRunner.getTable('bem');
        if (bemTable2?.findColumnByName('valor_atual')) {
            await queryRunner.dropColumn('bem', 'valor_atual');
        }
    }
}
