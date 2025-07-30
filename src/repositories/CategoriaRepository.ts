import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Categoria } from "../entities/Categoria";

export class CategoriaRepository {
    private repository: Repository<Categoria>;

    constructor() {
        this.repository = AppDataSource.getRepository(Categoria);
    }

    async findAll(): Promise<Categoria[]> {
        return this.repository.find({
            where: { ativo: true },
            relations: ['bens'],
            order: { nome_categoria: 'ASC' }
        });
    }

    async findById(cod_categoria: number): Promise<Categoria | null> {
        return this.repository.findOne({
            where: { cod_categoria, ativo: true },
            relations: ['bens']
        });
    }

    async findByNome(nome_categoria: string): Promise<Categoria | null> {
        return this.repository.findOne({
            where: { nome_categoria, ativo: true }
        });
    }

    async findByCodigo(codigo_categoria: string): Promise<Categoria | null> {
        return this.repository.findOne({
            where: { codigo_categoria, ativo: true }
        });
    }

    async create(categoriaData: Partial<Categoria>): Promise<Categoria> {
        const categoria = this.repository.create(categoriaData);
        return this.repository.save(categoria);
    }

    async update(cod_categoria: number, categoriaData: Partial<Categoria>): Promise<Categoria | null> {
        await this.repository.update(cod_categoria, categoriaData);
        return this.findById(cod_categoria);
    }

    async delete(cod_categoria: number): Promise<void> {
        await this.repository.update(cod_categoria, { ativo: false });
    }

    async findWithBens(cod_categoria: number): Promise<Categoria | null> {
        return this.repository.findOne({
            where: { cod_categoria, ativo: true },
            relations: ['bens']
        });
    }

    async countBensByCategoria(cod_categoria: number): Promise<number> {
        const categoria = await this.repository.findOne({
            where: { cod_categoria, ativo: true },
            relations: ['bens']
        });
        return categoria?.bens?.length || 0;
    }
}
