import { Request, Response } from 'express';
import { UsuarioService } from '../services/UsuarioService';
import { criptografarSenha } from '../auth/authService';

export class UsuarioController {
    private usuarioService = new UsuarioService();

    async listarUsuarios(req: Request, res: Response) {
        try {
            const usuarios = await this.usuarioService.listarTodos();
            res.json({ usuarios });
        } catch (error) {
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async listarTodosUsuarios(req: Request, res: Response) {
        try {
            const usuarios = await this.usuarioService.listarTodosIncluindoInativos();
            res.json({ usuarios });
        } catch (error) {
            console.error('Erro ao listar todos os usuários:', error);
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async obterPerfil(req: Request, res: Response) {
        try {
            const usuario = await this.usuarioService.buscarPorId(req.user!.id);

            if (!usuario) {
                return res.status(404).json({ erro: 'Usuário não encontrado' });
            }

            res.json({ usuario });
        } catch (error) {
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async obterUsuario(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const usuario = await this.usuarioService.buscarPorId(parseInt(id));

            if (!usuario) {
                return res.status(404).json({ erro: 'Usuário não encontrado' });
            }

            res.json({ usuario });
        } catch (error) {
            console.error('Erro ao obter usuário:', error);
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async atualizarUsuario(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { nome, cargo, email, telefone, cod_setor, perfil, senha } = req.body;

            // Validações básicas
            if (!nome || !cargo || !email || !cod_setor) {
                return res.status(400).json({ 
                    erro: 'Campos obrigatórios: nome, cargo, email, cod_setor' 
                });
            }

            // Validar perfil se fornecido
            if (perfil && !['admin', 'local'].includes(perfil)) {
                return res.status(400).json({ 
                    erro: 'Perfil deve ser "admin" ou "local"' 
                });
            }

            // Preparar dados para atualização
            const dadosAtualizacao: any = {
                nome: nome.trim(),
                cargo: cargo.trim(),
                email: email.trim().toLowerCase(),
                telefone: telefone?.trim(),
                cod_setor: parseInt(cod_setor),
                perfil: perfil || 'local'
            };

            // Criptografar nova senha se fornecida
            if (senha && senha.trim()) {
                dadosAtualizacao.senha = await criptografarSenha(senha.trim());
            }

            const usuarioAtualizado = await this.usuarioService.atualizarUsuario(
                parseInt(id), 
                dadosAtualizacao
            );

            if (!usuarioAtualizado) {
                return res.status(404).json({ erro: 'Usuário não encontrado' });
            }

            res.json({ 
                mensagem: 'Usuário atualizado com sucesso',
                usuario: usuarioAtualizado 
            });
        } catch (error: any) {
            console.error('Erro ao atualizar usuário:', error);
            
            if (error.message === 'Usuário não encontrado') {
                return res.status(404).json({ erro: error.message });
            }
            if (error.message === 'Setor não encontrado') {
                return res.status(400).json({ erro: error.message });
            }
            if (error.message === 'Email já está sendo usado por outro usuário') {
                return res.status(409).json({ erro: error.message });
            }
            
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async excluirUsuario(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = parseInt(id);

            // Verificar se o usuário não está tentando excluir a si mesmo
            if (req.user!.id === userId) {
                return res.status(400).json({ 
                    erro: 'Não é possível excluir seu próprio usuário' 
                });
            }

            await this.usuarioService.deletarUsuario(userId);

            res.json({ mensagem: 'Usuário excluído com sucesso' });
        } catch (error: any) {
            console.error('Erro ao excluir usuário:', error);
            
            if (error.message === 'Usuário não encontrado') {
                return res.status(404).json({ erro: error.message });
            }
            
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async reativarUsuario(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const usuario = await this.usuarioService.reativarUsuario(parseInt(id));

            if (!usuario) {
                return res.status(404).json({ erro: 'Usuário não encontrado' });
            }

            res.json({ 
                mensagem: 'Usuário reativado com sucesso',
                usuario 
            });
        } catch (error: any) {
            console.error('Erro ao reativar usuário:', error);
            
            if (error.message === 'Usuário não encontrado') {
                return res.status(404).json({ erro: error.message });
            }
            
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }

    async listarUsuariosPorSetor(req: Request, res: Response) {
        try {
            const { cod_setor } = req.params;
            const usuarios = await this.usuarioService.listarPorSetor(parseInt(cod_setor));
            
            res.json({ usuarios });
        } catch (error) {
            console.error('Erro ao listar usuários por setor:', error);
            res.status(500).json({ erro: 'Erro interno do servidor' });
        }
    }
}
