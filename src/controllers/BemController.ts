import { Request, Response } from 'express';
import { BemService } from '../services/BemService';
import { toInt } from '../utils/number';

export class BemController {
    private bemService = new BemService();

    async listarBens(req: Request, res: Response) {
        try {
            const bens = await this.bemService.listarBens();
            res.json(bens);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterBem(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            console.log(`[DEBUG] obterBem chamado com cod_bem: "${cod_bem}" | URL: ${req.originalUrl} | Path: ${req.path}`);
            const id = toInt(cod_bem);
            if (id === null) {
                console.log(`[DEBUG] toInt("${cod_bem}") retornou null - enviando erro 400`);
                return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            }
            const bem = await this.bemService.obterBemPorId(id);
            if (!bem) return res.status(404).json({ erro: 'Bem não encontrado' });
            res.json(bem);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async criarBemTangivel(req: Request, res: Response) {
        try {
            const bem = await this.bemService.criarBemTangivel(req.body);
            res.status(201).json(bem);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async criarBemIntangivel(req: Request, res: Response) {
        try {
            const bem = await this.bemService.criarBemIntangivel(req.body);
            res.status(201).json(bem);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async atualizarBem(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            const id = toInt(cod_bem);
            if (id === null) return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            const bem = await this.bemService.atualizarBem(id, req.body);
            if (!bem) return res.status(404).json({ erro: 'Bem não encontrado' });
            res.json(bem);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async darBaixa(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            const id = toInt(cod_bem);
            if (id === null) return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            const { observacoes } = req.body || {};
            const atualizado = await this.bemService.darBaixa(id, observacoes);
            if (!atualizado) return res.status(404).json({ erro: 'Bem não encontrado' });
            res.json({ success: true, message: 'Bem baixado com sucesso', bem: atualizado });
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirBem(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            const id = toInt(cod_bem);
            if (id === null) return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            await this.bemService.excluirBem(id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirBemComCascade(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            const id = toInt(cod_bem);
            if (id === null) return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            const resultado = await this.bemService.excluirBemComCascade(id);
            
            // Log da operação para auditoria
            console.log(`[EXCLUSÃO CASCADE] Usuário ${req.user?.id_usuario} excluiu bem ${resultado.bem_excluido} com ${resultado.transferencias_excluidas} transferências`);
            
            res.json({
                success: true,
                message: `Bem ${resultado.bem_excluido} excluído com sucesso`,
                ...resultado
            });
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async listarBensTangiveis(req: Request, res: Response) {
        try {
            console.log(`[DEBUG] listarBensTangiveis chamado | URL: ${req.originalUrl} | Path: ${req.path}`);
            const bens = await this.bemService.listarBensTangiveis();
            res.json(bens);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async listarBensIntangiveis(req: Request, res: Response) {
        try {
            const bens = await this.bemService.listarBensIntangiveis();
            res.json(bens);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterEstatisticasPorStatus(req: Request, res: Response) {
        try {
            const filtro = {
                cod_local: req.query.cod_local ? Number(req.query.cod_local) : undefined,
                cod_setor: req.query.cod_setor ? Number(req.query.cod_setor) : undefined,
            };
            const stats = await this.bemService.obterEstatisticasPorStatus(filtro);
            res.json(stats);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterPainelEstatisticas(req: Request, res: Response) {
        try {
            const filtro = {
                cod_local: req.query.cod_local ? Number(req.query.cod_local) : undefined,
                cod_setor: req.query.cod_setor ? Number(req.query.cod_setor) : undefined,
            };
            const data = await this.bemService.obterPainelEstatisticas(filtro);
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    // Upload/gestão de imagens
    async uploadImagens(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            const files = (req as any).files as Array<Express.Multer.File> | undefined;
            const caminhos = (files || []).map(f => `/uploads/bens/${f.filename}`);
            const id = toInt(cod_bem);
            if (id === null) return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            const atualizado = await this.bemService.atualizarImagens(id, caminhos);
            res.json(atualizado);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async removerImagem(req: Request, res: Response) {
        try {
            const { cod_bem, index } = req.params;
            const id = toInt(cod_bem);
            const idx = toInt(index);
            if (id === null) return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            if (idx === null || (idx < 1 || idx > 3)) return res.status(400).json({ erro: 'index inválido: deve ser 1, 2 ou 3' });
            const atualizado = await this.bemService.removerImagem(id, idx as 1|2|3);
            res.json(atualizado);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async excluirTodosBens(req: Request, res: Response) {
        try {
            // Verificação adicional de segurança para esta operação crítica
            const confirmacao = req.body?.confirmacao;
            
            if (confirmacao !== 'EXCLUIR_TODOS_OS_BENS') {
                return res.status(400).json({ 
                    erro: 'Confirmação obrigatória. Envie { "confirmacao": "EXCLUIR_TODOS_OS_BENS" } no body da requisição.' 
                });
            }

            const resultado = await this.bemService.excluirTodosBens();
            
            // Log da operação para auditoria
            console.log(`[EXCLUSÃO MASSA] Usuário ${req.user?.id_usuario} executou exclusão em massa: ${resultado.totalExcluidos} bens excluídos`);
            
            res.json(resultado);
        } catch (error: any) {
            console.error(`[EXCLUSÃO MASSA ERRO] Usuário ${req.user?.id_usuario}: ${error.message}`);
            res.status(500).json({ erro: error.message });
        }
    }
}
