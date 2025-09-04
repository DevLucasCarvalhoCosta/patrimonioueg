import { Request, Response } from 'express';
import { LocalService } from '../services/LocalService';
import { toInt } from '../utils/number';

export class LocalController {
    private localService = new LocalService();

    async listarLocais(req: Request, res: Response) {
        try {
            const locais = await this.localService.listarLocais();
            res.json(locais);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const id = toInt(cod_local);
            if (id === null) return res.status(400).json({ erro: 'cod_local inválido: deve ser inteiro' });
            const local = await this.localService.obterLocalPorId(id);
            if (!local) return res.status(404).json({ erro: 'Local não encontrado' });
            res.json(local);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async criarLocal(req: Request, res: Response) {
        try {
            const local = await this.localService.criarLocal(req.body);
            res.status(201).json(local);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async atualizarLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const id = toInt(cod_local);
            if (id === null) return res.status(400).json({ erro: 'cod_local inválido: deve ser inteiro' });
            const local = await this.localService.atualizarLocal(id, req.body);
            if (!local) return res.status(404).json({ erro: 'Local não encontrado' });
            res.json(local);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const id = toInt(cod_local);
            if (id === null) return res.status(400).json({ erro: 'cod_local inválido: deve ser inteiro' });
            await this.localService.excluirLocal(id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async obterLocalComBens(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const id = toInt(cod_local);
            if (id === null) return res.status(400).json({ erro: 'cod_local inválido: deve ser inteiro' });
            const local = await this.localService.obterLocalComBens(id);
            if (!local) return res.status(404).json({ erro: 'Local não encontrado' });
            res.json(local);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async contarBensPorLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const id = toInt(cod_local);
            if (id === null) return res.status(400).json({ erro: 'cod_local inválido: deve ser inteiro' });
            const count = await this.localService.contarBensPorLocal(id);
            res.json({ quantidade: count });
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }
}
