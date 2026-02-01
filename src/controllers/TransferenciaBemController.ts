import { Request, Response } from "express";
import { TransferenciaBemService } from "../services/TransferenciaBemService";
import { toInt } from "../utils/number";

export class TransferenciaBemController {
  private transferenciaService = new TransferenciaBemService();

  async executarTransferencia(req: Request, res: Response) {
    try {
      const {
        cod_bem,
        cod_local_destino,
        motivo,
        observacoes,
        estado_conservacao_origem,
        estado_conservacao_destino,
      } = req.body;

      const id_usuario_responsavel = req.user?.id;

      if (!id_usuario_responsavel) {
        return res.status(401).json({ erro: "Usuário não autenticado" });
      }

      if (req.user?.perfil !== "admin") {
        return res.status(403).json({
          erro: "Apenas administradores podem executar transferências",
        });
      }

      const transferencia = await this.transferenciaService.executarTransferencia({
        cod_bem,
        cod_local_destino,
        id_usuario_responsavel,
        motivo,
        observacoes,
        estado_conservacao_origem,
        estado_conservacao_destino,
      });

      res.status(201).json({
        sucesso: true,
        mensagem: "Transferência executada com sucesso",
        transferencia,
      });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  }

  async listar(req: Request, res: Response) {
    try {
      const transferencias = await this.transferenciaService.listarTransferencias();
      res.json(transferencias);
    } catch (error: any) {
      res.status(500).json({ erro: error.message });
    }
  }

  async obterPorId(req: Request, res: Response) {
    try {
      const { cod_transferencia } = req.params;
      const id = toInt(cod_transferencia);
      if (id === null) {
        return res.status(400).json({ erro: "cod_transferencia inválido" });
      }

      const transferencia = await this.transferenciaService.obterTransferenciaPorId(id);
      if (!transferencia) {
        return res.status(404).json({ erro: "Transferência não encontrada" });
      }

      res.json(transferencia);
    } catch (error: any) {
      res.status(500).json({ erro: error.message });
    }
  }

  async listarPorBem(req: Request, res: Response) {
    try {
      const { cod_bem } = req.params;
      const id = toInt(cod_bem);
      if (id === null) {
        return res.status(400).json({ erro: "cod_bem inválido" });
      }

      const transferencias = await this.transferenciaService.listarTransferenciasPorBem(id);
      res.json(transferencias);
    } catch (error: any) {
      res.status(500).json({ erro: error.message });
    }
  }

  async listarPorLocal(req: Request, res: Response) {
    try {
      const { cod_local } = req.params;
      const { tipo = "ambos" } = req.query;
      const id = toInt(cod_local);
      if (id === null) {
        return res.status(400).json({ erro: "cod_local inválido" });
      }

      const transferencias = await this.transferenciaService.listarTransferenciasPorLocal(
        id,
        tipo as "origem" | "destino" | "ambos"
      );
      res.json(transferencias);
    } catch (error: any) {
      res.status(500).json({ erro: error.message });
    }
  }

  async listarPorSetor(req: Request, res: Response) {
    try {
      const { cod_setor } = req.params;
      const { tipo = "ambos" } = req.query;
      const id = toInt(cod_setor);
      if (id === null) {
        return res.status(400).json({ erro: "cod_setor inválido" });
      }

      const transferencias = await this.transferenciaService.listarTransferenciasPorSetor(
        id,
        tipo as "origem" | "destino" | "ambos"
      );
      res.json(transferencias);
    } catch (error: any) {
      res.status(500).json({ erro: error.message });
    }
  }

  async listarPorUsuario(req: Request, res: Response) {
    try {
      const { id_usuario } = req.params;
      const id = toInt(id_usuario);
      if (id === null) {
        return res.status(400).json({ erro: "id_usuario inválido" });
      }

      const transferencias = await this.transferenciaService.listarTransferenciasPorUsuario(id);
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
      const { dataInicio, dataFim } = req.query;

      if (!dataInicio || !dataFim) {
        return res.status(400).json({ erro: "dataInicio e dataFim são obrigatórios" });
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

  async obterRecentes(req: Request, res: Response) {
    try {
      const { limite = "10" } = req.query;
      const lim = toInt(limite);
      if (lim === null || lim <= 0) {
        return res.status(400).json({ erro: "limite inválido" });
      }

      const transferencias = await this.transferenciaService.obterTransferenciasRecentes(lim);
      res.json(transferencias);
    } catch (error: any) {
      res.status(500).json({ erro: error.message });
    }
  }
}
