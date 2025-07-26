import { Request, Response } from 'express';
import { UsuarioService } from '../services/UsuarioService';
import { gerarToken, verificarSenha } from '../auth/authService';

export class AuthController {
    private usuarioService = new UsuarioService();

    async login(req: Request, res: Response) {
        try {
            const { email, senha } = req.body;

            if (!email || !senha) {
                return res.status(400).json({ erro: 'Email e senha são obrigatórios' });
            }

            const usuario = await this.usuarioService.buscarPorEmail(email);

            if (!usuario || !(await verificarSenha(senha, usuario.senha))) {
                return res.status(401).json({ erro: 'Credenciais inválidas' });
            }

            const token = gerarToken({ id: usuario.id_usuario, perfil: usuario.perfil });
            return res.json({
                token,
                perfil: usuario.perfil,
                usuario: {
                    id: usuario.id_usuario,
                    nome: usuario.nome,
                    email: usuario.email,
                    perfil: usuario.perfil
                }
            });
        } catch (error) {
            console.error('Erro no login:', error);
            return res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async register(req: Request, res: Response) {
        try {
            const { nome, cargo, email, senha, telefone, cod_setor, perfil = 'local' } = req.body;

            if (!nome || !cargo || !email || !senha || !telefone || !cod_setor) {
                return res.status(400).json({ erro: 'Todos os campos são obrigatórios' });
            }

            const novoUsuario = await this.usuarioService.criarUsuario({
                nome,
                cargo,
                email,
                senha,
                telefone,
                cod_setor,
                perfil: perfil === 'admin' ? 'admin' : 'local'
            });

            return res.status(201).json({
                mensagem: 'Usuário criado com sucesso',
                usuario: {
                    id: novoUsuario.id_usuario,
                    nome: novoUsuario.nome,
                    email: novoUsuario.email,
                    perfil: novoUsuario.perfil
                }
            });
        } catch (error: any) {
            console.error('Erro no registro:', error);

            if (error.message === 'Email já cadastrado') {
                return res.status(400).json({ erro: error.message });
            }

            return res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }
}
