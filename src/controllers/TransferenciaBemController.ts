import { Request, Response } from 'express';
import { TransferenciaBemService } from '../services/TransferenciaBemService';

export class TransferenciaBemController {
    private transferenciaService = new TransferenciaBemService();

    async solicitarTransferencia(req: Request, res: Response) {
        try {
            const { cod_bem, cod_local_destino, motivo, observacoes_origem, estado_conservacao_origem } = req.body;
            const id_usuario_solicitante = (req as any).usuario.id_usuario;

            const transferencia = await this.transferenciaService.solicitarTransferencia({
                cod_bem,
                cod_local_destino,
                id_usuario_solicitante,
                motivo,
                observacoes_origem,
                estado_conservacao_origem
            });

            res.status(201).json(transferencia);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async aprovarTransferencia(req: Request, res: Response) {
        try {
            const { cod_transferencia } = req.params;
            const { observacoes_aprovacao, observacoes_destino, estado_conservacao_destino } = req.body;
            const id_usuario_aprovador = (req as any).usuario.id_usuario;

            const transferencia = await this.transferenciaService.aprovarTransferencia(
                Number(cod_transferencia),
                {
                    id_usuario_aprovador,
                    observacoes_aprovacao,
                    observacoes_destino,
                    estado_conservacao_destino
                }
            );

            res.json(transferencia);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async executarTransferencia(req: Request, res: Response) {
        try {
            const { cod_transferencia } = req.params;
            const transferencia = await this.transferenciaService.executarTransferencia(Number(cod_transferencia));
            res.json(transferencia);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async rejeitarTransferencia(req: Request, res: Response) {
        try {
            const { cod_transferencia } = req.params;
            const { observacoes_aprovacao } = req.body;
            const id_usuario_aprovador = (req as any).usuario.id_usuario;

            if (!observacoes_aprovacao) {
                return res.status(400).json({ erro: 'Observações são obrigatórias para rejeitar uma transferência' });
            }

            const transferencia = await this.transferenciaService.rejeitarTransferencia(
                Number(cod_transferencia),
                {
                    id_usuario_aprovador,
                    observacoes_aprovacao
                }
            );

            res.json(transferencia);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async cancelarTransferencia(req: Request, res: Response) {
        try {
            const { cod_transferencia } = req.params;
            const { motivo } = req.body;
            const id_usuario = (req as any).usuario.id_usuario;

            const transferencia = await this.transferenciaService.cancelarTransferencia(
                Number(cod_transferencia),
                id_usuario,
                motivo
            );

            res.json(transferencia);
        } catch (error: any) {
            res.status(400).json({ erro: error.message });
        }
    }

    async listarTransferencias(req: Request, res: Response) {
        try {
            const transferencias = await this.transferenciaService.listarTransferencias();
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterTransferencia(req: Request, res: Response) {
        try {
            const { cod_transferencia } = req.params;
            const transferencia = await this.transferenciaService.obterTransferenciaPorId(Number(cod_transferencia));
            
            if (!transferencia) {
                return res.status(404).json({ erro: 'Transferência não encontrada' });
            }

            res.json(transferencia);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async listarTransferenciasPorStatus(req: Request, res: Response) {
        try {
            const { status } = req.params;
            const transferencias = await this.transferenciaService.listarTransferenciasPorStatus(status);
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async listarTransferenciasPorBem(req: Request, res: Response) {
        try {
            const { cod_bem } = req.params;
            const transferencias = await this.transferenciaService.listarTransferenciasPorBem(Number(cod_bem));
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async listarTransferenciasPorLocal(req: Request, res: Response) {
        try {
            const { cod_local } = req.params;
            const { tipo = 'ambos' } = req.query;
            const transferencias = await this.transferenciaService.listarTransferenciasPorLocal(
                Number(cod_local), 
                tipo as 'origem' | 'destino' | 'ambos'
            );
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async listarTransferenciasPorSetor(req: Request, res: Response) {
        try {
            const { cod_setor } = req.params;
            const { tipo = 'ambos' } = req.query;
            const transferencias = await this.transferenciaService.listarTransferenciasPorSetor(
                Number(cod_setor), 
                tipo as 'origem' | 'destino' | 'ambos'
            );
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async listarMinhasTransferencias(req: Request, res: Response) {
        try {
            const id_usuario = (req as any).usuario.id_usuario;
            const { tipo = 'ambos' } = req.query;
            const transferencias = await this.transferenciaService.listarTransferenciasPorUsuario(
                id_usuario, 
                tipo as 'solicitante' | 'aprovador' | 'ambos'
            );
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async listarTransferenciasPendentes(req: Request, res: Response) {
        try {
            const transferencias = await this.transferenciaService.listarTransferenciasPendentes();
            res.json(transferencias);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterEstatisticas(req: Request, res: Response) {
        try {
            const estatisticas = await this.transferenciaService.obterEstatisticas();
            res.json(estatisticas);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }

    async obterEstatisticasPorPeriodo(req: Request, res: Response) {
        try {
            const { data_inicio, data_fim } = req.query;

            if (!data_inicio || !data_fim) {
                return res.status(400).json({ erro: 'Parâmetros data_inicio e data_fim são obrigatórios' });
            }

            const dataInicio = new Date(data_inicio as string);
            const dataFim = new Date(data_fim as string);

            if (isNaN(dataInicio.getTime()) || isNaN(dataFim.getTime())) {
                return res.status(400).json({ erro: 'Formato de data inválido. Use YYYY-MM-DD' });
            }

            if (dataInicio > dataFim) {
                return res.status(400).json({ erro: 'Data de início deve ser anterior à data de fim' });
            }

            const estatisticas = await this.transferenciaService.obterEstatisticasPorPeriodo(dataInicio, dataFim);
            res.json(estatisticas);
        } catch (error: any) {
            res.status(500).json({ erro: error.message });
        }
    }
}
