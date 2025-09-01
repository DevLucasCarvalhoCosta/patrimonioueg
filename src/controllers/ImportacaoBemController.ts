import { Request, Response } from 'express';
import { ImportacaoBemService } from '../services/ImportacaoBemService';
import * as fs from 'fs';

export class ImportacaoBemController {
    private importacaoService = new ImportacaoBemService();

    /**
     * Upload e processamento inicial do PDF
     */
    async uploadPDF(req: Request, res: Response) {
        try {
            const file = req.file;
            if (!file) {
                return res.status(400).json({ erro: 'Arquivo PDF não fornecido' });
            }

            const id_usuario = (req.user as any)?.id_usuario ?? (req.user as any)?.id;
            if (!id_usuario) {
                return res.status(401).json({ erro: 'Usuário não identificado no token' });
            }
            const pdfBuffer = fs.readFileSync(file.path);

            const importacao = await this.importacaoService.criarImportacao(
                pdfBuffer,
                file.originalname,
                file.mimetype,
                file.path,
                id_usuario
            );

            res.status(201).json({
                message: 'PDF processado com sucesso',
                importacao: {
                    id: importacao.id,
                    arquivo_nome: importacao.arquivo_nome,
                    status: importacao.status,
                    total_linhas: importacao.total_linhas,
                    com_erro: importacao.com_erro
                }
            });
        } catch (error: any) {
            // Remover arquivo em caso de erro
            if (req.file?.path && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Lista importações do usuário
     */
    async listarImportacoes(req: Request, res: Response) {
        try {
            const id_usuario = (req.user as any)?.id_usuario ?? (req.user as any)?.id;
            if (!id_usuario) {
                return res.status(401).json({ erro: 'Usuário não identificado no token' });
            }
            const importacoes = await this.importacaoService.listarImportacoesPorUsuario(id_usuario);
            res.json(importacoes);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Obtém detalhes de uma importação
     */
    async obterImportacao(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const importacao = await this.importacaoService.obterImportacao(id);
            
            if (!importacao) {
                return res.status(404).json({ erro: 'Importação não encontrada' });
            }

            res.json(importacao);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Obtém itens de uma importação para revisão
     */
    async obterItensImportacao(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const itens = await this.importacaoService.obterItensImportacao(id);
            res.json(itens);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Reprocessa normalização dos dados
     */
    async reprocessarNormalizacao(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await this.importacaoService.processarNormalizacao(id);
            
            const importacao = await this.importacaoService.obterImportacao(id);
            res.json({
                message: 'Normalização reprocessada com sucesso',
                importacao
            });
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Confirma a importação e cria os bens
     */
    async confirmarImportacao(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const stats = await this.importacaoService.confirmarImportacao(id);
            
            res.json({
                message: 'Importação confirmada com sucesso',
                stats
            });
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Cancela uma importação
     */
    async cancelarImportacao(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await this.importacaoService.cancelarImportacao(id);
            
            res.json({ message: 'Importação cancelada com sucesso' });
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Remove uma importação
     */
    async excluirImportacao(req: Request, res: Response) {
        try {
            const { id } = req.params;
            
            // Obter dados da importação para remover arquivo
            const importacao = await this.importacaoService.obterImportacao(id);
            if (importacao && fs.existsSync(importacao.arquivo_path)) {
                fs.unlinkSync(importacao.arquivo_path);
            }

            await this.importacaoService.excluirImportacao(id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Estatísticas das importações
     */
    async obterEstatisticas(req: Request, res: Response) {
        try {
            const stats = await this.importacaoService.obterEstatisticas();
            res.json(stats);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }
}
