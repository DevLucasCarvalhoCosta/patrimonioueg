import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Setor } from "../entities/Setor";

export class SetorRepository {
    private repository: Repository<Setor>;

    constructor() {
        this.repository = AppDataSource.getRepository(Setor);
    }

    async findAll(): Promise<Setor[]> {
        return this.repository.find({
            where: { ativo: true },
            relations: ['usuarios', 'locais', 'responsavel'],
            order: { nome_setor: 'ASC' }
        });
    }

    async findById(cod_setor: number): Promise<Setor | null> {
        return this.repository.findOne({
            where: { cod_setor, ativo: true },
            relations: ['usuarios', 'locais', 'responsavel']
        });
    }

    async findByNome(nome_setor: string): Promise<Setor | null> {
        return this.repository.findOne({
            where: { nome_setor, ativo: true }
        });
    }

    async create(setorData: Partial<Setor>): Promise<Setor> {
        const setor = this.repository.create(setorData);
        return this.repository.save(setor);
    }

    async update(cod_setor: number, setorData: Partial<Setor>): Promise<Setor | null> {
        await this.repository.update(cod_setor, setorData);
        return this.findById(cod_setor);
    }

    async delete(cod_setor: number): Promise<void> {
        await this.repository.update(cod_setor, { ativo: false });
    }

    async findWithUsuarios(cod_setor: number): Promise<Setor | null> {
        return this.repository.findOne({
            where: { cod_setor, ativo: true },
            relations: ['usuarios', 'responsavel']
        });
    }

    async findWithLocais(cod_setor: number): Promise<Setor | null> {
        return this.repository.findOne({
            where: { cod_setor, ativo: true },
            relations: ['locais', 'responsavel']
        });
    }

    async findByResponsavel(id_responsavel: number): Promise<Setor[]> {
        return this.repository.find({
            where: { id_responsavel, ativo: true },
            relations: ['responsavel'],
            order: { nome_setor: 'ASC' }
        });
    }
}
