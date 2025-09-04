import { Request, Response } from 'express';
import { TransferenciaBemService } from '../services/TransferenciaBemService';
import { toInt } from '../utils/number';

export class TransferenciaBemController {
    private transferenciaService = new TransferenciaBemService();

    /**
     * Executar transferência diretamente (apenas admins)
     * POST /api/transferencias/executar
     */
    async executarTransferencia(req: Request, res: Response) {
        try {
            const { 
                cod_bem, 
                cod_local_destino, 
                motivo, 
                observacoes, 
                estado_conservacao_origem, 
                estado_conservacao_destino 
            } = req.body;
            
            const id_usuario_responsavel = req.user?.id;

            if (!id_usuario_responsavel) {
                return res.status(401).json({ erro: 'Usuário não autenticado' });
            }

            // Verificar se é admin
            if (req.user?.perfil !== 'admin') {
                return res.status(403).json({ 
                    erro: 'Apenas administradores podem executar transferências' 
                });
            }

            const transferencia = await this.transferenciaService.executarTransferencia({
                cod_bem,
                cod_local_destino,
                id_usuario_responsavel,
                motivo,
                observacoes,
                estado_conservacao_origem,
                estado_conservacao_destino
            });

            res.status(201).json({
                sucesso: true,
                mensagem: 'Transferência executada com sucesso',
                transferencia
            });
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Listar todas as transferências
     * GET /api/transferencias
     */
    async listar(req: Request, res: Response) {
        try {
            const transferencias = await this.transferenciaService.listarTransferencias();
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Obter transferência por ID
     * GET /api/transferencias/:cod_transferencia
     */
    async obterPorId(req: Request, res: Response) {
        try {
            const { cod_transferencia } = req.params;
            const id = toInt(cod_transferencia);
            if (id === null) return res.status(400).json({ erro: 'cod_transferencia inválido: deve ser inteiro' });
            const transferencia = await this.transferenciaService.obterTransferenciaPorId(id);

            if (!transferencia) {
                return res.status(404).json({ erro: 'Transferência não encontrada' });
            }

            res.json(transferencia);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Listar transferências por bem (histórico)
     * GET /api/transferencias/bem/:cod_bem
     */
    async listarPorBem(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            const id = toInt(cod_bem);
            if (id === null) return res.status(400).json({ erro: 'cod_bem inválido: deve ser inteiro' });
            const transferencias = await this.transferenciaService.listarTransferenciasPorBem(id);
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Listar transferências por local
     * GET /api/transferencias/local/:cod_local?tipo=origem|destino|ambos
     */
    async listarPorLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const { tipo = 'ambos' } = req.query;
            const id = toInt(cod_local);
            if (id === null) return res.status(400).json({ erro: 'cod_local inválido: deve ser inteiro' });

            const transferencias = await this.transferenciaService.listarTransferenciasPorLocal(
                id, 
                tipo as 'origem' | 'destino' | 'ambos'
            );
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Listar transferências por setor
     * GET /api/transferencias/setor/:cod_setor?tipo=origem|destino|ambos
     */
    async listarPorSetor(req: Request, res: Response) {
        try {
            const { cod_setor } = req.params;
            const { tipo = 'ambos' } = req.query;
            const id = toInt(cod_setor);
            if (id === null) return res.status(400).json({ erro: 'cod_setor inválido: deve ser inteiro' });

            const transferencias = await this.transferenciaService.listarTransferenciasPorSetor(
                id, 
                tipo as 'origem' | 'destino' | 'ambos'
            );
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Listar transferências por usuário responsável
     * GET /api/transferencias/usuario/:id_usuario
     */
    async listarPorUsuario(req: Request, res: Response) {
        try {
            const { id_usuario } = req.params;
            const id = toInt(id_usuario);
            if (id === null) return res.status(400).json({ erro: 'id_usuario inválido: deve ser inteiro' });
            const transferencias = await this.transferenciaService.listarTransferenciasPorUsuario(id);
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Obter estatísticas de transferências
     * GET /api/transferencias/estatisticas
     */
    async obterEstatisticas(req: Request, res: Response) {
        try {
            const estatisticas = await this.transferenciaService.obterEstatisticas();
            res.json(estatisticas);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Obter estatísticas por período
     * GET /api/transferencias/estatisticas/periodo?dataInicio=2024-01-01&dataFim=2024-12-31
     */
    async obterEstatisticasPorPeriodo(req: Request, res: Response) {
        try {
            const { dataInicio, dataFim } = req.query;

            if (!dataInicio || !dataFim) {
                return res.status(400).json({ erro: 'dataInicio e dataFim são obrigatórios' });
            }

            const estatisticas = await this.transferenciaService.obterEstatisticasPorPeriodo(
                new Date(dataInicio as string),
                new Date(dataFim as string)
            );
            res.json(estatisticas);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Obter transferências recentes (para dashboard)
     * GET /api/transferencias/recentes?limite=10
     */
    async obterRecentes(req: Request, res: Response) {
        try {
            const { limite = '10' } = req.query;
            const lim = toInt(limite);
            if (lim === null || lim <= 0) return res.status(400).json({ erro: 'limite inválido: deve ser inteiro positivo' });
            const transferencias = await this.transferenciaService.obterTransferenciasRecentes(lim);
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }
}
