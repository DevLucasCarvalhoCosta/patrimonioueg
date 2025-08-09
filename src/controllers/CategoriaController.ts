import { Request, Response } from 'express';
import { CategoriaService } from '../services/CategoriaService';

export class CategoriaController {
    private categoriaService = new CategoriaService();

    async listarCategorias(req: Request, res: Response) {
        try {
            const categorias = await this.categoriaService.listarCategorias();
            res.json(categorias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterCategoria(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const categoria = await this.categoriaService.obterCategoriaPorId(Number(cod_categoria));
            if (!categoria) return res.status(404).json({ erro: 'Categoria não encontrada' });
            res.json(categoria);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async criarCategoria(req: Request, res: Response) {
        try {
            const categoria = await this.categoriaService.criarCategoria(req.body);
            res.status(201).json(categoria);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async atualizarCategoria(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const categoria = await this.categoriaService.atualizarCategoria(Number(cod_categoria), req.body);
            if (!categoria) return res.status(404).json({ erro: 'Categoria não encontrada' });
            res.json(categoria);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirCategoria(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            await this.categoriaService.excluirCategoria(Number(cod_categoria));
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async obterCategoriaComBens(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const categoria = await this.categoriaService.obterCategoriaComBens(Number(cod_categoria));
            if (!categoria) return res.status(404).json({ erro: 'Categoria não encontrada' });
            res.json(categoria);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async contarBensPorCategoria(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const count = await this.categoriaService.contarBensPorCategoria(Number(cod_categoria));
            res.json({ quantidade: count });
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }
}
