import { AppDataSource } from '../config/database';
import { Usuario } from '../entities/Usuario';
import { criptografarSenha } from '../auth/authService';

export class UsuarioService {
    private repository = AppDataSource.getRepository(Usuario);

    async criarUsuario(dados: {
        nome: string;
        cargo: string;
        email: string;
        senha: string;
        telefone: string;
        cod_setor: number;
        perfil?: 'admin' | 'local';
    }) {
        const { senha, perfil = 'local', ...outrosDados } = dados;

        // Verifica se email já existe
        const usuarioExistente = await this.repository.findOne({
            where: { email: dados.email }
        });

        if (usuarioExistente) {
            throw new Error('Email já cadastrado');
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
        return await this.repository.findOne({ where: { email } });
    }

    async buscarPorId(id: number) {
        return await this.repository.findOne({
            where: { id_usuario: id },
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor']
        });
    }

    async listarTodos() {
        return await this.repository.find({
            select: ['id_usuario', 'nome', 'email', 'cargo', 'perfil', 'telefone', 'cod_setor']
        });
    }

    async atualizarUsuario(id: number, dados: Partial<Usuario>) {
        await this.repository.update(id, dados);
        return await this.buscarPorId(id);
    }

    async deletarUsuario(id: number) {
        const resultado = await this.repository.delete(id);
        return (resultado.affected ?? 0) > 0;
    }
}
