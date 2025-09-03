import { Request, Response } from 'express';
import { UsuarioService } from '../services/UsuarioService';
import { gerarToken, verificarSenha, criptografarSenha } from '../auth/authService';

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

            // Registrar o primeiro login se for senha temporária
            if (usuario.senha_temporaria && !usuario.primeiro_login) {
                await this.usuarioService.registrarPrimeiroLogin(usuario.id_usuario);
            }

            const token = gerarToken({ id: usuario.id_usuario, perfil: usuario.perfil });
            
            return res.json({
                token,
                perfil: usuario.perfil,
                senha_temporaria: usuario.senha_temporaria,
                primeiro_login: !usuario.primeiro_login && usuario.senha_temporaria,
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

    async alterarSenhaTemporaria(req: Request, res: Response) {
        try {
            const { senha_atual, nova_senha, confirmar_senha } = req.body;
            const userId = req.user!.id;

            if (!senha_atual || !nova_senha || !confirmar_senha) {
                return res.status(400).json({ 
                    erro: 'Senha atual, nova senha e confirmação são obrigatórios' 
                });
            }

            if (nova_senha !== confirmar_senha) {
                return res.status(400).json({ 
                    erro: 'Nova senha e confirmação não conferem' 
                });
            }

            if (nova_senha.length < 6) {
                return res.status(400).json({ 
                    erro: 'Nova senha deve ter pelo menos 6 caracteres' 
                });
            }

            const usuario = await this.usuarioService.buscarPorId(userId);
            if (!usuario) {
                return res.status(404).json({ erro: 'Usuário não encontrado' });
            }

            // Verificar senha atual
            if (!(await verificarSenha(senha_atual, usuario.senha))) {
                return res.status(401).json({ erro: 'Senha atual incorreta' });
            }

            // Atualizar para nova senha definitiva
            const novaSenhaCriptografada = await criptografarSenha(nova_senha);
            await this.usuarioService.definirSenhaDefinitiva(userId, novaSenhaCriptografada);

            return res.json({
                mensagem: 'Senha alterada com sucesso',
                senha_temporaria: false
            });

        } catch (error) {
            console.error('Erro ao alterar senha:', error);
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
