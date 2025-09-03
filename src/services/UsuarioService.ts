import { Usuario } from '../entities/Usuario';
import { SetorRepository } from '../repositories/SetorRepository';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { criptografarSenha } from '../auth/authService';

export class UsuarioService {
    private repository: UsuarioRepository;
    private setorRepository: SetorRepository;

    constructor() {
        this.repository = new UsuarioRepository();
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
        const usuarioExistente = await this.repository.findByEmailActive(dados.email);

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
            perfil,
            senha_temporaria: true, // Nova senha sempre é temporária
            primeiro_login: undefined
        });

        return await this.repository.save(novoUsuario as Usuario);
    }

    async buscarPorEmail(email: string) {
        return await this.repository.findByEmailActive(email);
    }

    async buscarPorId(id: number) {
        return await this.repository.findByIdActive(id);
    }

    async listarTodos() {
        return await this.repository.findAllActive();
    }

    async listarTodosIncluindoInativos() {
        return await this.repository.findAll();
    }

    async listarPorSetor(cod_setor: number) {
        return await this.repository.findBySetorActive(cod_setor);
    }

    async atualizarUsuario(id: number, dados: Partial<Usuario>) {
        const usuarioExistente = await this.repository.findByIdActive(id);

        if (!usuarioExistente) {
            throw new Error('Usuário não encontrado');
        }

        // Verifica se o setor existe (se estiver sendo alterado)
        if (dados.cod_setor && dados.cod_setor !== usuarioExistente.cod_setor) {
            const setor = await this.setorRepository.findById(dados.cod_setor);
            if (!setor) {
                throw new Error('Setor não encontrado');
            }
        }

        // Verifica se o novo email já existe (se estiver sendo alterado)
        if (dados.email && dados.email !== usuarioExistente.email) {
            const usuarioComMesmoEmail = await this.repository.findByEmailActive(dados.email);
            if (usuarioComMesmoEmail && usuarioComMesmoEmail.id_usuario !== id) {
                throw new Error('Email já está sendo usado por outro usuário');
            }
        }

        const { id_usuario, data_criacao, ativo, ...dadosParaAtualizar } = dados;

        const dadosFinais = {
            ...dadosParaAtualizar,
            data_atualizacao: new Date()
        };

        if (dadosFinais.senha) {
            dadosFinais.senha_temporaria = true;
            dadosFinais.primeiro_login = undefined;
        }

        return await this.repository.update(id, dadosFinais);
    }

    async deletarUsuario(id: number) {
        const usuarioExistente = await this.repository.findByIdActive(id);

        if (!usuarioExistente) {
            throw new Error('Usuário não encontrado');
        }

        // Desativar ao invés de deletar fisicamente
        return await this.repository.deactivate(id);
    }

    async reativarUsuario(id: number) {
        const usuario = await this.repository.findByIdAny(id);

        if (!usuario) {
            throw new Error('Usuário não encontrado');
        }

        return await this.repository.reactivate(id);
    }

    async registrarPrimeiroLogin(id: number) {
        const usuario = await this.repository.findByIdActive(id);
        
        if (!usuario) {
            throw new Error('Usuário não encontrado');
        }

        if (!usuario.senha_temporaria) {
            return usuario; 
        }

        return await this.repository.update(id, {
            primeiro_login: new Date()
        });
    }

    async definirSenhaDefinitiva(id: number, novaSenhaCriptografada: string) {
        const usuario = await this.repository.findByIdActive(id);
        
        if (!usuario) {
            throw new Error('Usuário não encontrado');
        }

        return await this.repository.update(id, {
            senha: novaSenhaCriptografada,
            senha_temporaria: false,
            data_atualizacao: new Date()
        });
    }
}
