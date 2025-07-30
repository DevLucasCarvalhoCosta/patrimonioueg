import { AppDataSource } from '../config/database';
import { Usuario } from '../entities/Usuario';
import { SetorRepository } from '../repositories/SetorRepository';
import { criptografarSenha } from '../auth/authService';

export class UsuarioService {
    private repository = AppDataSource.getRepository(Usuario);
    private setorRepository: SetorRepository;

    constructor() {
        this.setorRepository = new SetorRepository();
    }

    async criarUsuario(dados: {
        nome: string;
        cargo: string;
        email: string;
        senha: string;
        telefone?: string;
        cod_setor: number;
        perfil?: 'admin' | 'local';
    }) {
        const { senha, perfil = 'local', ...outrosDados } = dados;

        // Verifica se email já existe
        const usuarioExistente = await this.repository.findOne({
            where: { email: dados.email, ativo: true }
        });

        if (usuarioExistente) {
            throw new Error('Email já cadastrado');
        }

        // Verifica se o setor existe
        const setor = await this.setorRepository.findById(dados.cod_setor);
        if (!setor) {
            throw new Error('Setor não encontrado');
        }

        const senhaCriptografada = await criptografarSenha(senha);

        const novoUsuario = this.repository.create({
            ...outrosDados,
            senha: senhaCriptografada,
            perfil
        });

        return await this.repository.save(novoUsuario);
    }

    async buscarPorEmail(email: string) {
        return await this.repository.findOne({ 
            where: { email, ativo: true },
            relations: ['setor']
        });
    }

    async buscarPorId(id: number) {
        return await this.repository.findOne({
            where: { id_usuario: id, ativo: true },
            relations: ['setor'],
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor', 'data_criacao', 'ativo']
        });
    }

    async listarTodos() {
        return await this.repository.find({
            where: { ativo: true },
            relations: ['setor'],
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor', 'data_criacao', 'ativo'],
            order: { nome: 'ASC' }
        });
    }

    async listarPorSetor(cod_setor: number) {
        return await this.repository.find({
            where: { cod_setor, ativo: true },
            relations: ['setor'],
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor', 'data_criacao', 'ativo'],
            order: { nome: 'ASC' }
        });
    }

    async atualizarUsuario(id: number, dados: Partial<Usuario>) {
        const usuarioExistente = await this.repository.findOne({
            where: { id_usuario: id, ativo: true }
        });

        if (!usuarioExistente) {
            throw new Error('Usuário não encontrado');
        }

        // Verifica se o setor existe (se estiver sendo alterado)
        if (dados.cod_setor) {
            const setor = await this.setorRepository.findById(dados.cod_setor);
            if (!setor) {
                throw new Error('Setor não encontrado');
            }
        }

        // Verifica se o novo email já existe (se estiver sendo alterado)
        if (dados.email && dados.email !== usuarioExistente.email) {
            const usuarioComMesmoEmail = await this.repository.findOne({
                where: { email: dados.email, ativo: true }
            });
            if (usuarioComMesmoEmail) {
                throw new Error('Email já está sendo usado por outro usuário');
            }
        }

        await this.repository.update(id, dados);
        return await this.buscarPorId(id);
    }

    async deletarUsuario(id: number) {
        const usuarioExistente = await this.repository.findOne({
            where: { id_usuario: id, ativo: true }
        });

        if (!usuarioExistente) {
            throw new Error('Usuário não encontrado');
        }

        // Desativar ao invés de deletar fisicamente
        await this.repository.update(id, { ativo: false });
        return true;
    }

    async reativarUsuario(id: number) {
        const usuario = await this.repository.findOne({
            where: { id_usuario: id }
        });

        if (!usuario) {
            throw new Error('Usuário não encontrado');
        }

        await this.repository.update(id, { ativo: true });
        return await this.buscarPorId(id);
    }
}
