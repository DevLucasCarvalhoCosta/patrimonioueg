import { Request, Response } from 'express';
import { UsuarioService } from '../services/UsuarioService';

export class UsuarioController {
  private usuarioService = new UsuarioService();

  async listarUsuarios(req: Request, res: Response) {
    try {
      const usuarios = await this.usuarioService.listarTodos();
      res.json({ usuarios });
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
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
      console.error('Erro ao buscar perfil:', error);
      res.status(500).json({ erro: 'Erro interno do servidor' });
    }
  }
}
