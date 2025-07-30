import { Request, Response } from 'express';
import { SetorService } from '../services/SetorService';

export class SetorController {
    private setorService: SetorService;

    constructor() {
        this.setorService = new SetorService();
    }

    async listarSetores(req: Request, res: Response) {
        try {
            const setores = await this.setorService.listarSetores();
            res.json(setores);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterSetor(req: Request, res: Response) {
        try {
            const { cod_setor } = req.params;
            const setor = await this.setorService.obterSetorPorId(parseInt(cod_setor));
            
            if (!setor) {
                return res.status(404).json({ erro: 'Setor não encontrado' });
            }

            res.json(setor);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async criarSetor(req: Request, res: Response) {
        try {
            const setor = await this.setorService.criarSetor(req.body);
            res.status(201).json(setor);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async atualizarSetor(req: Request, res: Response) {
        try {
            const { cod_setor } = req.params;
            const setor = await this.setorService.atualizarSetor(parseInt(cod_setor), req.body);
            
            if (!setor) {
                return res.status(404).json({ erro: 'Setor não encontrado' });
            }

            res.json(setor);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirSetor(req: Request, res: Response) {
        try {
            const { cod_setor } = req.params;
            await this.setorService.excluirSetor(parseInt(cod_setor));
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }
}
