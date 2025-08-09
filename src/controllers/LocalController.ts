import { Request, Response } from 'express';
import { LocalService } from '../services/LocalService';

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
            const local = await this.localService.obterLocalPorId(Number(cod_local));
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
            const local = await this.localService.atualizarLocal(Number(cod_local), req.body);
            if (!local) return res.status(404).json({ erro: 'Local não encontrado' });
            res.json(local);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            await this.localService.excluirLocal(Number(cod_local));
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async obterLocalComBens(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const local = await this.localService.obterLocalComBens(Number(cod_local));
            if (!local) return res.status(404).json({ erro: 'Local não encontrado' });
            res.json(local);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async contarBensPorLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const count = await this.localService.contarBensPorLocal(Number(cod_local));
            res.json({ quantidade: count });
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }
}
