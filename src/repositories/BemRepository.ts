import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Bem } from "../entities/Bem";
import { BemTangivel } from "../entities/BemTangivel";
import { BemIntangivel } from "../entities/BemIntangivel";

export class BemRepository {
    private repository: Repository<Bem>;
    private tangivelRepository: Repository<BemTangivel>;
    private intangivelRepository: Repository<BemIntangivel>;

    constructor() {
        this.repository = AppDataSource.getRepository(Bem);
        this.tangivelRepository = AppDataSource.getRepository(BemTangivel);
        this.intangivelRepository = AppDataSource.getRepository(BemIntangivel);
    }

    async findAll(): Promise<Bem[]> {
        return this.repository.find({
            where: { status: 'ativo' },
            relations: ['local', 'categoria', 'local.setor'],
            order: { numero_patrimonio: 'ASC' }
        });
    }

    async findById(cod_bem: number): Promise<Bem | null> {
        return this.repository.findOne({
            where: { cod_bem },
            relations: ['local', 'categoria', 'local.setor']
        });
    }

    async findByNumeroPatrimonio(numero_patrimonio: string): Promise<Bem | null> {
        return this.repository.findOne({
            where: { numero_patrimonio, status: 'ativo' },
            relations: ['local', 'categoria', 'local.setor']
        });
    }

    async findByLocal(cod_local: number): Promise<Bem[]> {
        return this.repository.find({
            where: { cod_local, status: 'ativo' },
            relations: ['categoria', 'local'],
            order: { numero_patrimonio: 'ASC' }
        });
    }

    async findByCategoria(cod_categoria: number): Promise<Bem[]> {
        return this.repository.find({
            where: { cod_categoria, status: 'ativo' },
            relations: ['local', 'categoria'],
            order: { numero_patrimonio: 'ASC' }
        });
    }

    async findByStatus(status: string): Promise<Bem[]> {
        return this.repository.find({
            where: { status },
            relations: ['local', 'categoria', 'local.setor'],
            order: { numero_patrimonio: 'ASC' }
        });
    }

    // Métodos para Bens Tangíveis
    async findAllTangiveis(): Promise<BemTangivel[]> {
        return this.tangivelRepository.find({
            where: { status: 'ativo' },
            relations: ['local', 'categoria', 'local.setor'],
            order: { numero_patrimonio: 'ASC' }
        });
    }

    async findTangivelById(cod_bem: number): Promise<BemTangivel | null> {
        return this.tangivelRepository.findOne({
            where: { cod_bem },
            relations: ['local', 'categoria', 'local.setor']
        });
    }

    async createTangivel(bemData: Partial<BemTangivel>): Promise<BemTangivel> {
        const bem = this.tangivelRepository.create(bemData);
        return this.tangivelRepository.save(bem);
    }

    // Métodos para Bens Intangíveis
    async findAllIntangiveis(): Promise<BemIntangivel[]> {
        return this.intangivelRepository.find({
            where: { status: 'ativo' },
            relations: ['local', 'categoria', 'local.setor'],
            order: { numero_patrimonio: 'ASC' }
        });
    }

    async findIntangivelById(cod_bem: number): Promise<BemIntangivel | null> {
        return this.intangivelRepository.findOne({
            where: { cod_bem },
            relations: ['local', 'categoria', 'local.setor']
        });
    }

    async createIntangivel(bemData: Partial<BemIntangivel>): Promise<BemIntangivel> {
        const bem = this.intangivelRepository.create(bemData);
        return this.intangivelRepository.save(bem);
    }

    // Métodos genéricos
    async update(cod_bem: number, bemData: Partial<Bem>): Promise<Bem | null> {
        await this.repository.update(cod_bem, bemData);
        return this.findById(cod_bem);
    }

    // Dar baixa (inativar) no bem sem excluir
    async baixar(cod_bem: number, observacoes?: string): Promise<Bem | null> {
        const data: Partial<Bem> = {
            status: 'baixado',
            data_atualizacao: new Date(),
        } as any;
        if (typeof observacoes === 'string' && observacoes.trim().length > 0) {
            (data as any).observacoes = observacoes;
        }
        await this.repository.update(cod_bem, data);
        return this.findById(cod_bem);
    }

    async delete(cod_bem: number): Promise<void> {
    await this.repository.delete({ cod_bem });
    }

    async clearImages(cod_bem: number): Promise<void> {
        await this.repository.update(cod_bem, { imagem1: null as any, imagem2: null as any, imagem3: null as any, data_atualizacao: new Date() });
    }

    async getImagePaths(cod_bem: number): Promise<{ imagem1?: string | null; imagem2?: string | null; imagem3?: string | null } | null> {
        const row = await this.repository.findOne({ where: { cod_bem }, select: ['cod_bem', 'imagem1', 'imagem2', 'imagem3'] as any });
        if (!row) return null;
        return { imagem1: row.imagem1, imagem2: row.imagem2, imagem3: row.imagem3 };
    }

    async findBySetor(cod_setor: number): Promise<Bem[]> {
        return this.repository
            .createQueryBuilder('bem')
            .leftJoinAndSelect('bem.local', 'local')
            .leftJoinAndSelect('bem.categoria', 'categoria')
            .leftJoinAndSelect('local.setor', 'setor')
            .where('setor.cod_setor = :cod_setor', { cod_setor })
            .andWhere('bem.status = :status', { status: 'ativo' })
            .orderBy('bem.numero_patrimonio', 'ASC')
            .getMany();
    }

    async countByStatus(): Promise<{ [key: string]: number }> {
        const result = await this.repository
            .createQueryBuilder('bem')
            .select('bem.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('bem.status')
            .getRawMany();

        return result.reduce((acc: any, item: any) => {
            acc[item.status] = parseInt(item.count);
            return acc;
        }, {} as { [key: string]: number });
    }

    // Estatísticas com filtros opcionais
    private applyFilters(qb: any, filter?: { cod_local?: number; cod_setor?: number }) {
        if (filter?.cod_local) {
            qb.andWhere('bem.cod_local = :cod_local', { cod_local: filter.cod_local });
        }
        if (filter?.cod_setor) {
            qb.leftJoin('bem.local', 'lfilter').leftJoin('lfilter.setor', 'sfilter');
            qb.andWhere('sfilter.cod_setor = :cod_setor', { cod_setor: filter.cod_setor });
        }
        return qb;
    }

    async statsByStatus(filter?: { cod_local?: number; cod_setor?: number }): Promise<{ [key: string]: number }> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .select('bem.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('bem.status');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.reduce((acc: any, item: any) => {
            acc[item.status] = parseInt(item.count);
            return acc;
        }, {} as { [key: string]: number });
    }

    async statsByTipo(filter?: { cod_local?: number; cod_setor?: number }): Promise<Array<{ tipo: string; count: number }>> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .select('bem.tipo_bem', 'tipo')
            .addSelect('COUNT(*)', 'count')
            .groupBy('bem.tipo_bem');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.map((r: any) => ({ tipo: r.tipo, count: parseInt(r.count) }));
    }

    async statsByEstado(filter?: { cod_local?: number; cod_setor?: number }): Promise<Array<{ estado: string; count: number }>> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .select('bem.estado_conservacao', 'estado')
            .addSelect('COUNT(*)', 'count')
            .groupBy('bem.estado_conservacao');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.map((r: any) => ({ estado: r.estado, count: parseInt(r.count) }));
    }

    async statsByCategoria(filter?: { cod_local?: number; cod_setor?: number }): Promise<Array<{ cod_categoria: number; nome_categoria: string; count: number }>> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .leftJoin('bem.categoria', 'cat')
            .select('cat.cod_categoria', 'cod_categoria')
            .addSelect('cat.nome_categoria', 'nome_categoria')
            .addSelect('COUNT(*)', 'count')
            .groupBy('cat.cod_categoria')
            .addGroupBy('cat.nome_categoria');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.map((r: any) => ({ cod_categoria: parseInt(r.cod_categoria), nome_categoria: r.nome_categoria, count: parseInt(r.count) }));
    }

    async statsByLocal(filter?: { cod_local?: number; cod_setor?: number }): Promise<Array<{ cod_local: number; nome_local: string; count: number }>> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .leftJoin('bem.local', 'loc')
            .select('loc.cod_local', 'cod_local')
            .addSelect('loc.nome_local', 'nome_local')
            .addSelect('COUNT(*)', 'count')
            .groupBy('loc.cod_local')
            .addGroupBy('loc.nome_local');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.map((r: any) => ({ cod_local: parseInt(r.cod_local), nome_local: r.nome_local, count: parseInt(r.count) }));
    }

    async statsBySetor(filter?: { cod_local?: number; cod_setor?: number }): Promise<Array<{ cod_setor: number; nome_setor: string; count: number }>> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .leftJoin('bem.local', 'loc')
            .leftJoin('loc.setor', 'set')
            .select('set.cod_setor', 'cod_setor')
            .addSelect('set.nome_setor', 'nome_setor')
            .addSelect('COUNT(*)', 'count')
            .groupBy('set.cod_setor')
            .addGroupBy('set.nome_setor');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.map((r: any) => ({ cod_setor: parseInt(r.cod_setor), nome_setor: r.nome_setor, count: parseInt(r.count) }));
    }

    async statsByAnoAquisicao(filter?: { cod_local?: number; cod_setor?: number }): Promise<Array<{ ano: number; count: number }>> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .select("EXTRACT(YEAR FROM bem.data_aquisicao)", 'ano')
            .addSelect('COUNT(*)', 'count')
            .where('bem.data_aquisicao IS NOT NULL')
            .groupBy('EXTRACT(YEAR FROM bem.data_aquisicao)')
            .orderBy('ano', 'ASC');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.map((r: any) => ({ ano: parseInt(r.ano), count: parseInt(r.count) }));
    }

    async sumValor(filter?: { cod_local?: number; cod_setor?: number }): Promise<number> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .select('COALESCE(SUM(bem.valor_aquisicao), 0)', 'total');
        this.applyFilters(qb, filter);
        const r = await qb.getRawOne();
        return parseFloat(r?.total || 0);
    }

    async sumValorPorCategoria(filter?: { cod_local?: number; cod_setor?: number }): Promise<Array<{ cod_categoria: number; nome_categoria: string; total: number }>> {
        const qb = this.repository
            .createQueryBuilder('bem')
            .leftJoin('bem.categoria', 'cat')
            .select('cat.cod_categoria', 'cod_categoria')
            .addSelect('cat.nome_categoria', 'nome_categoria')
            .addSelect('COALESCE(SUM(bem.valor_aquisicao), 0)', 'total')
            .groupBy('cat.cod_categoria')
            .addGroupBy('cat.nome_categoria');
        this.applyFilters(qb, filter);
        const result = await qb.getRawMany();
        return result.map((r: any) => ({ cod_categoria: parseInt(r.cod_categoria), nome_categoria: r.nome_categoria, total: parseFloat(r.total) }));
    }

    // Métodos para importação em lote
    async findNumeroPatrimonioExistentes(numerosPatrimonio: string[]): Promise<string[]> {
        if (numerosPatrimonio.length === 0) return [];
        
        const result = await this.repository
            .createQueryBuilder('bem')
            .select('bem.numero_patrimonio')
            .where('bem.numero_patrimonio IN (:...numeros)', { numeros: numerosPatrimonio })
            .andWhere('bem.status = :status', { status: 'ativo' })
            .getMany();
        
        return result.map(r => r.numero_patrimonio);
    }

    async count(): Promise<number> {
        return this.repository.count({
            where: { status: 'ativo' }
        });
    }

    async countByCategoria(): Promise<Array<{ categoria: string; total: number }>> {
        const result = await this.repository
            .createQueryBuilder('bem')
            .leftJoin('bem.categoria', 'cat')
            .select('cat.nome_categoria', 'categoria')
            .addSelect('COUNT(*)', 'total')
            .where('bem.status = :status', { status: 'ativo' })
            .groupBy('cat.nome_categoria')
            .orderBy('total', 'DESC')
            .getRawMany();

        return result.map((r: any) => ({ 
            categoria: r.categoria || 'Sem categoria', 
            total: parseInt(r.total) 
        }));
    }

    async countByLocal(): Promise<Array<{ local: string; total: number }>> {
        const result = await this.repository
            .createQueryBuilder('bem')
            .leftJoin('bem.local', 'loc')
            .select('loc.nome_local', 'local')
            .addSelect('COUNT(*)', 'total')
            .where('bem.status = :status', { status: 'ativo' })
            .groupBy('loc.nome_local')
            .orderBy('total', 'DESC')
            .getRawMany();

        return result.map((r: any) => ({ 
            local: r.local || 'Sem local', 
            total: parseInt(r.total) 
        }));
    }

    async countBySetor(): Promise<Array<{ setor: string; total: number }>> {
        const result = await this.repository
            .createQueryBuilder('bem')
            .leftJoin('bem.local', 'loc')
            .leftJoin('loc.setor', 'set')
            .select('set.nome_setor', 'setor')
            .addSelect('COUNT(*)', 'total')
            .where('bem.status = :status', { status: 'ativo' })
            .groupBy('set.nome_setor')
            .orderBy('total', 'DESC')
            .getRawMany();

        return result.map((r: any) => ({ 
            setor: r.setor || 'Sem setor', 
            total: parseInt(r.total) 
        }));
    }

    async countByEstado(): Promise<Array<{ estado: string; total: number }>> {
        const result = await this.repository
            .createQueryBuilder('bem')
            .select('bem.estado_conservacao', 'estado')
            .addSelect('COUNT(*)', 'total')
            .where('bem.status = :status', { status: 'ativo' })
            .groupBy('bem.estado_conservacao')
            .orderBy('total', 'DESC')
            .getRawMany();

        return result.map((r: any) => ({ 
            estado: r.estado || 'Não informado', 
            total: parseInt(r.total) 
        }));
    }

    async deleteAll(): Promise<{ totalExcluidos: number; totalComTransferencias: number }> {
        // Contar quantos bens ativos existem
        const totalAtivos = await this.repository.count({
            where: { status: 'ativo' }
        });

        // Contar transferências que serão excluídas
        const totalTransferencias = await this.countTransferenciasByBensAtivos();

        // Excluir todas as transferências dos bens ativos primeiro (CASCADE)
        await this.deleteTransferenciasByBensAtivos();

        await this.repository
            .createQueryBuilder()
            .delete()
            .from(Bem)
            .where('status = :status', { status: 'ativo' })
            .execute();

        return {
            totalExcluidos: totalAtivos,
            totalComTransferencias: totalTransferencias
        };
    }

    async checkDependencias(cod_bem: number): Promise<{
        temDependencias: boolean;
        transferencias: number;
        detalhes: string[];
    }> {
        const transferencias = await this.repository.query(`
            SELECT COUNT(*) as count 
            FROM transferencia_bem 
            WHERE cod_bem = $1
        `, [cod_bem]);

        const totalTransferencias = parseInt(transferencias[0]?.count || '0');
        const temDependencias = totalTransferencias > 0;
        const detalhes: string[] = [];

        if (totalTransferencias > 0) {
            detalhes.push(`${totalTransferencias} transferência(s) associada(s)`);
        }

        return {
            temDependencias,
            transferencias: totalTransferencias,
            detalhes
        };
    }

    async deleteWithCascade(cod_bem: number): Promise<void> {
        // Excluir transferências do bem primeiro
        await this.repository.query(`
            DELETE FROM transferencia_bem 
            WHERE cod_bem = $1
        `, [cod_bem]);

    // Depois excluir o bem (hard delete)
    await this.repository.delete({ cod_bem });
    }

    private async countTransferenciasByBensAtivos(): Promise<number> {
        try {
            const result = await this.repository.query(`
                SELECT COUNT(*) as count 
                FROM transferencia_bem tb 
                INNER JOIN bem b ON b.cod_bem = tb.cod_bem 
                WHERE b.status = 'ativo'
            `);
            return parseInt(result[0]?.count || '0');
        } catch (error) {
            console.warn('Aviso: Não foi possível contar transferências:', error);
            return 0;
        }
    }

    private async deleteTransferenciasByBensAtivos(): Promise<void> {
        try {
            await this.repository.query(`
                DELETE FROM transferencia_bem 
                WHERE cod_bem IN (
                    SELECT cod_bem FROM bem WHERE status = 'ativo'
                )
            `);
        } catch (error) {
            console.warn('Aviso: Não foi possível excluir transferências:', error);
        }
    }
}
