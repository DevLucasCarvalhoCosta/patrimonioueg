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
            where: { numero_patrimonio },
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

    async delete(cod_bem: number): Promise<void> {
        await this.repository.update(cod_bem, { status: 'baixado' });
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

        return result.reduce((acc, item) => {
            acc[item.status] = parseInt(item.count);
            return acc;
        }, {});
    }
}
