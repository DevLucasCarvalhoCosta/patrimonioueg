import { Request, Response } from 'express';
import { z } from 'zod';
import { UsuarioService } from '../services/UsuarioService';
import { gerarToken, verificarSenha, criptografarSenha } from '../auth/authService';
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, AlterarSenhaTemporariaRequest } from '../contracts/auth';

export class AuthController {
    private usuarioService = new UsuarioService();

    async login(req: Request, res: Response) {
        try {
            const schema = z.object({
                email: z.string().email(),
                senha: z.string().min(1)
            });
            const { email, senha } = schema.parse(req.body as LoginRequest);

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

            const payload: LoginResponse = {
                token,
                perfil: usuario.perfil,
                senha_temporaria: usuario.senha_temporaria,
                primeiro_login: !usuario.primeiro_login && usuario.senha_temporaria || undefined,
                usuario: {
                    id: usuario.id_usuario,
                    nome: usuario.nome,
                    email: usuario.email,
                    perfil: usuario.perfil
                }
            };
            return res.json(payload);
        } catch (error: any) {
            if (error?.name === 'ZodError') {
                return res.status(400).json({ erro: 'Dados inválidos', detalhes: error.issues });
            }
            console.error('Erro no login:', error);
            return res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async alterarSenhaTemporaria(req: Request, res: Response) {
        try {
            const schema = z.object({
                senha_atual: z.string().min(1),
                nova_senha: z.string().min(6),
                confirmar_senha: z.string().min(6)
            }).refine((d: { senha_atual: string; nova_senha: string; confirmar_senha: string; }) => d.nova_senha === d.confirmar_senha, { message: 'Nova senha e confirmação não conferem', path: ['confirmar_senha']});
            const { senha_atual, nova_senha, confirmar_senha } = schema.parse(req.body as AlterarSenhaTemporariaRequest);
            const userId = req.user!.id;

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

        } catch (error: any) {
            if (error?.name === 'ZodError') {
                return res.status(400).json({ erro: 'Dados inválidos', detalhes: error.issues });
            }
            console.error('Erro ao alterar senha:', error);
            return res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async register(req: Request, res: Response) {
        try {
            const schema = z.object({
                nome: z.string().min(2),
                cargo: z.string().min(2),
                email: z.string().email(),
                senha: z.string().min(6),
                telefone: z.string().min(6),
                cod_setor: z.coerce.number().int().positive(),
                perfil: z.enum(['admin','local']).optional().default('local')
            });
            const { nome, cargo, email, senha, telefone, cod_setor, perfil } = schema.parse(req.body as RegisterRequest);

            const novoUsuario = await this.usuarioService.criarUsuario({
                nome,
                cargo,
                email,
                senha,
                telefone,
                cod_setor,
                perfil: perfil === 'admin' ? 'admin' : 'local'
            });

            const payload: RegisterResponse = {
                mensagem: 'Usuário criado com sucesso',
                usuario: {
                    id: novoUsuario.id_usuario,
                    nome: novoUsuario.nome,
                    email: novoUsuario.email,
                    perfil: novoUsuario.perfil
                }
            };
            return res.status(201).json(payload);
        } catch (error: any) {
            console.error('Erro no registro:', error);

            if (error.message === 'Email já cadastrado') {
                return res.status(400).json({ erro: error.message });
            }
            if (error?.name === 'ZodError') {
                return res.status(400).json({ erro: 'Dados inválidos', detalhes: error.issues });
            }

            return res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }
}
