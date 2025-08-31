import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { ImportacaoBem, ImportacaoBemStatus } from "../entities/ImportacaoBem";

export class ImportacaoBemRepository {
    private repository: Repository<ImportacaoBem>;

    constructor() {
        this.repository = AppDataSource.getRepository(ImportacaoBem);
    }

    async findAll(): Promise<ImportacaoBem[]> {
        return this.repository.find({
            relations: ['usuario', 'itens'],
            order: { created_at: 'DESC' }
        });
    }

    async findById(id: string): Promise<ImportacaoBem | null> {
        return this.repository.findOne({
            where: { id },
            relations: ['usuario', 'itens']
        });
    }

    async findByUsuario(id_usuario: number): Promise<ImportacaoBem[]> {
        return this.repository.find({
            where: { id_usuario },
            relations: ['usuario', 'itens'],
            order: { created_at: 'DESC' }
        });
    }

    async findByStatus(status: ImportacaoBemStatus): Promise<ImportacaoBem[]> {
        return this.repository.find({
            where: { status },
            relations: ['usuario', 'itens'],
            order: { created_at: 'DESC' }
        });
    }

    async create(importacaoData: Partial<ImportacaoBem>): Promise<ImportacaoBem> {
        const importacao = this.repository.create(importacaoData);
        return this.repository.save(importacao);
    }

    async update(id: string, importacaoData: Partial<ImportacaoBem>): Promise<ImportacaoBem | null> {
        await this.repository.update(id, { ...importacaoData, updated_at: new Date() });
        return this.findById(id);
    }

    async delete(id: string): Promise<void> {
        await this.repository.delete(id);
    }

    async countByStatus(): Promise<{ [key: string]: number }> {
        const result = await this.repository
            .createQueryBuilder('importacao')
            .select('importacao.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('importacao.status')
            .getRawMany();

        return result.reduce((acc: any, item: any) => {
            acc[item.status] = parseInt(item.count);
            return acc;
        }, {} as { [key: string]: number });
    }

    async findWithStatistics(): Promise<ImportacaoBem[]> {
        return this.repository.find({
            relations: ['usuario'],
            order: { created_at: 'DESC' }
        });
    }
}
