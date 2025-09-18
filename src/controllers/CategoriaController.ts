import { Request, Response } from 'express';
import { CategoriaService } from '../services/CategoriaService';
import { toInt } from '../utils/number';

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
            const id = toInt(cod_categoria);
            if (id === null) return res.status(400).json({ erro: 'cod_categoria inválido: deve ser inteiro' });
            const categoria = await this.categoriaService.obterCategoriaPorId(id);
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
            const id = toInt(cod_categoria);
            if (id === null) return res.status(400).json({ erro: 'cod_categoria inválido: deve ser inteiro' });
            const categoria = await this.categoriaService.atualizarCategoria(id, req.body);
            if (!categoria) return res.status(404).json({ erro: 'Categoria não encontrada' });
            res.json(categoria);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirCategoria(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const id = toInt(cod_categoria);
            if (id === null) return res.status(400).json({ erro: 'cod_categoria inválido: deve ser inteiro' });
            await this.categoriaService.excluirCategoria(id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async obterCategoriaComBens(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const id = toInt(cod_categoria);
            if (id === null) return res.status(400).json({ erro: 'cod_categoria inválido: deve ser inteiro' });
            const categoria = await this.categoriaService.obterCategoriaComBens(id);
            if (!categoria) return res.status(404).json({ erro: 'Categoria não encontrada' });
            res.json(categoria);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async contarBensPorCategoria(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const id = toInt(cod_categoria);
            if (id === null) return res.status(400).json({ erro: 'cod_categoria inválido: deve ser inteiro' });
            const count = await this.categoriaService.contarBensPorCategoria(id);
            res.json({ quantidade: count });
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    // Upload/gestão de imagens da categoria
    async uploadImagens(req: Request, res: Response) {
        try {
            const { cod_categoria } = req.params;
            const id = toInt(cod_categoria);
            if (id === null) return res.status(400).json({ erro: 'cod_categoria inválido: deve ser inteiro' });
            const files = (req as any).files as Array<Express.Multer.File> | undefined;
            const caminhos = (files || []).map(f => `/uploads/categorias/${f.filename}`);
            const atualizado = await this.categoriaService.atualizarImagens(id, caminhos);
            res.json(atualizado);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async removerImagem(req: Request, res: Response) {
        try {
            const { cod_categoria, index } = req.params;
            const id = toInt(cod_categoria);
            const idx = toInt(index);
            if (id === null) return res.status(400).json({ erro: 'cod_categoria inválido: deve ser inteiro' });
            if (idx === null || (idx < 1 || idx > 10)) return res.status(400).json({ erro: 'index inválido: deve ser de 1 a 10' });
            const atualizado = await this.categoriaService.removerImagem(id, idx as 1|2|3|4|5|6|7|8|9|10);
            res.json(atualizado);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }
}
