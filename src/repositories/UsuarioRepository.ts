import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Usuario } from "../entities/Usuario";

export class UsuarioRepository {
    private repository: Repository<Usuario>;

    constructor() {
        this.repository = AppDataSource.getRepository(Usuario);
    }

    async findAllActive() {
        return this.repository.find({
            where: { ativo: true },
            relations: ['setor'],
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor', 'data_criacao', 'ativo', 'senha_temporaria', 'primeiro_login'],
            order: { nome: 'ASC' }
        });
    }

    async findAll() {
        return this.repository.find({
            relations: ['setor'],
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor', 'data_criacao', 'ativo', 'senha_temporaria', 'primeiro_login'],
            order: { ativo: 'DESC', nome: 'ASC' }
        });
    }

    async findBySetorActive(cod_setor: number) {
        return this.repository.find({
            where: { cod_setor, ativo: true },
            relations: ['setor'],
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor', 'data_criacao', 'ativo', 'senha_temporaria', 'primeiro_login'],
            order: { nome: 'ASC' }
        });
    }

    async findByEmailActive(email: string) {
        return this.repository.findOne({
            where: { email, ativo: true },
            relations: ['setor']
        });
    }

    async findByIdActive(id: number) {
        return this.repository.findOne({
            where: { id_usuario: id, ativo: true },
            relations: ['setor'],
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor', 'data_criacao', 'ativo', 'senha_temporaria', 'primeiro_login', 'senha']
        });
    }    async findByIdAny(id: number) {
        return this.repository.findOne({ where: { id_usuario: id } });
    }

    async findById(id: number) {
        return this.repository.findOne({ 
            where: { id_usuario: id },
            relations: ['setor']
        });
    }

    create(data: Partial<Usuario>) {
        return this.repository.create(data);
    }

    save(usuario: Usuario) {
        return this.repository.save(usuario);
    }

    async update(id: number, data: Partial<Usuario>) {
        await this.repository.update(id, data);
        return this.findByIdActive(id);
    }

    async deactivate(id: number) {
        await this.repository.update(id, { ativo: false });
        return true;
    }

    async reactivate(id: number) {
        await this.repository.update(id, { ativo: true });
        return this.findByIdActive(id);
    }
}
