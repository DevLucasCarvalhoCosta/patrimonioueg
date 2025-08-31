import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { ImportacaoBemItem, ImportacaoBemItemStatus } from "../entities/ImportacaoBemItem";

export class ImportacaoBemItemRepository {
    private repository: Repository<ImportacaoBemItem>;

    constructor() {
        this.repository = AppDataSource.getRepository(ImportacaoBemItem);
    }

    async findAll(): Promise<ImportacaoBemItem[]> {
        return this.repository.find({
            relations: ['importacao'],
            order: { row_index: 'ASC' }
        });
    }

    async findById(id: string): Promise<ImportacaoBemItem | null> {
        return this.repository.findOne({
            where: { id },
            relations: ['importacao']
        });
    }

    async findByImportacao(importacao_id: string): Promise<ImportacaoBemItem[]> {
        return this.repository.find({
            where: { importacao_id },
            order: { row_index: 'ASC' }
        });
    }

    async findByStatus(status: ImportacaoBemItemStatus): Promise<ImportacaoBemItem[]> {
        return this.repository.find({
            where: { status },
            relations: ['importacao'],
            order: { created_at: 'DESC' }
        });
    }

    async findByNumeroPatrimonio(numero_patrimonio: string): Promise<ImportacaoBemItem[]> {
        return this.repository.find({
            where: { numero_patrimonio },
            relations: ['importacao']
        });
    }

    async create(itemData: Partial<ImportacaoBemItem>): Promise<ImportacaoBemItem> {
        const item = this.repository.create(itemData);
        return this.repository.save(item);
    }

    async createMany(itemsData: Partial<ImportacaoBemItem>[]): Promise<ImportacaoBemItem[]> {
        const items = this.repository.create(itemsData);
        return this.repository.save(items);
    }

    async update(id: string, itemData: Partial<ImportacaoBemItem>): Promise<ImportacaoBemItem | null> {
        await this.repository.update(id, { ...itemData, updated_at: new Date() });
        return this.findById(id);
    }

    async updateMany(ids: string[], itemData: Partial<ImportacaoBemItem>): Promise<void> {
        await this.repository.update(ids, { ...itemData, updated_at: new Date() });
    }

    async delete(id: string): Promise<void> {
        await this.repository.delete(id);
    }

    async deleteByImportacao(importacao_id: string): Promise<void> {
        await this.repository.delete({ importacao_id });
    }

    async countByStatus(importacao_id: string): Promise<{ [key: string]: number }> {
        const result = await this.repository
            .createQueryBuilder('item')
            .select('item.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .where('item.importacao_id = :importacao_id', { importacao_id })
            .groupBy('item.status')
            .getRawMany();

        return result.reduce((acc: any, item: any) => {
            acc[item.status] = parseInt(item.count);
            return acc;
        }, {} as { [key: string]: number });
    }

    async findDuplicatesByPatrimonio(importacao_id: string): Promise<ImportacaoBemItem[]> {
        return this.repository
            .createQueryBuilder('item')
            .where('item.importacao_id = :importacao_id', { importacao_id })
            .andWhere('item.numero_patrimonio IN (SELECT bem.numero_patrimonio FROM bem WHERE bem.numero_patrimonio IS NOT NULL)')
            .getMany();
    }

    async findReadyItems(importacao_id: string): Promise<ImportacaoBemItem[]> {
        return this.repository.find({
            where: { 
                importacao_id,
                status: 'READY' 
            },
            order: { row_index: 'ASC' }
        });
    }

    async markAsCreated(ids: string[]): Promise<void> {
        await this.repository.update(ids, { 
            status: 'CREATED',
            updated_at: new Date() 
        });
    }
}
