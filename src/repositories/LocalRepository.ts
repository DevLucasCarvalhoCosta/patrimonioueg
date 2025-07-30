import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Local } from "../entities/Local";

export class LocalRepository {
    private repository: Repository<Local>;

    constructor() {
        this.repository = AppDataSource.getRepository(Local);
    }

    async findAll(): Promise<Local[]> {
        return this.repository.find({
            where: { ativo: true },
            relations: ['setor', 'bens'],
            order: { nome_local: 'ASC' }
        });
    }

    async findById(cod_local: number): Promise<Local | null> {
        return this.repository.findOne({
            where: { cod_local, ativo: true },
            relations: ['setor', 'bens']
        });
    }

    async findBySetor(cod_setor: number): Promise<Local[]> {
        return this.repository.find({
            where: { cod_setor, ativo: true },
            relations: ['setor'],
            order: { nome_local: 'ASC' }
        });
    }

    async findByNome(nome_local: string): Promise<Local | null> {
        return this.repository.findOne({
            where: { nome_local, ativo: true },
            relations: ['setor']
        });
    }

    async create(localData: Partial<Local>): Promise<Local> {
        const local = this.repository.create(localData);
        return this.repository.save(local);
    }

    async update(cod_local: number, localData: Partial<Local>): Promise<Local | null> {
        await this.repository.update(cod_local, localData);
        return this.findById(cod_local);
    }

    async delete(cod_local: number): Promise<void> {
        await this.repository.update(cod_local, { ativo: false });
    }

    async findWithBens(cod_local: number): Promise<Local | null> {
        return this.repository.findOne({
            where: { cod_local, ativo: true },
            relations: ['bens', 'setor']
        });
    }

    async countBensByLocal(cod_local: number): Promise<number> {
        const local = await this.repository.findOne({
            where: { cod_local, ativo: true },
            relations: ['bens']
        });
        return local?.bens?.length || 0;
    }
}
