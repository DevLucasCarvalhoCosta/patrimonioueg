import { TransferenciaBemRepository } from "../repositories/TransferenciaBemRepository";
import { BemRepository } from "../repositories/BemRepository";
import { LocalRepository } from "../repositories/LocalRepository";
import { UsuarioRepository } from "../repositories/UsuarioRepository";
import { TransferenciaBem } from "../entities/TransferenciaBem";

export class TransferenciaBemService {
    private transferenciaRepository: TransferenciaBemRepository;
    private bemRepository: BemRepository;
    private localRepository: LocalRepository;
    private usuarioRepository: UsuarioRepository;

    constructor() {
        this.transferenciaRepository = new TransferenciaBemRepository();
        this.bemRepository = new BemRepository();
        this.localRepository = new LocalRepository();
        this.usuarioRepository = new UsuarioRepository();
    }

    /**
     * Executa transferência diretamente (apenas para admins)
     * Novo fluxo simplificado: admin faz a transferência e ela é executada imediatamente
     */
    async executarTransferencia(dadosTransferencia: {
        cod_bem: number;
        cod_local_destino: number;
        id_usuario_responsavel: number;
        motivo?: string;
        observacoes?: string;
        estado_conservacao_origem?: string;
        estado_conservacao_destino?: string;
    }): Promise<TransferenciaBem> {
        // Validar se o usuário é admin
        const usuario = await this.usuarioRepository.findById(dadosTransferencia.id_usuario_responsavel);
        if (!usuario) {
            throw new Error("Usuário não encontrado");
        }
        if (usuario.perfil !== 'admin') {
            throw new Error("Apenas administradores podem executar transferências");
        }

        // Validar se o bem existe e está ativo
        const bem = await this.bemRepository.findById(dadosTransferencia.cod_bem);
        if (!bem) {
            throw new Error("Bem não encontrado");
        }
        if (bem.status !== 'ativo') {
            throw new Error("Apenas bens ativos podem ser transferidos");
        }

        // Validar se o local de destino existe e está ativo
        const localDestino = await this.localRepository.findById(dadosTransferencia.cod_local_destino);
        if (!localDestino) {
            throw new Error("Local de destino não encontrado");
        }
        if (!localDestino.ativo) {
            throw new Error("Local de destino não está ativo");
        }

        // Validar se não é transferência para o mesmo local
        if (bem.cod_local === dadosTransferencia.cod_local_destino) {
            throw new Error("O bem já está no local de destino informado");
        }

        // Atualizar o local do bem primeiro
        await this.bemRepository.update(dadosTransferencia.cod_bem, {
            cod_local: dadosTransferencia.cod_local_destino,
            estado_conservacao: dadosTransferencia.estado_conservacao_destino || bem.estado_conservacao
        });

        // Criar o registro da transferência (já executada)
        const transferencia = await this.transferenciaRepository.create({
            cod_bem: dadosTransferencia.cod_bem,
            cod_local_origem: bem.cod_local,
            cod_local_destino: dadosTransferencia.cod_local_destino,
            id_usuario_responsavel: dadosTransferencia.id_usuario_responsavel,
            motivo: dadosTransferencia.motivo,
            observacoes: dadosTransferencia.observacoes,
            estado_conservacao_origem: dadosTransferencia.estado_conservacao_origem || bem.estado_conservacao,
            estado_conservacao_destino: dadosTransferencia.estado_conservacao_destino || bem.estado_conservacao,
            status: 'executada',
            data_transferencia: new Date()
        });

        return transferencia;
    }

    /**
     * Listar todas as transferências (para visualização)
     */
    async listarTransferencias(): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findAll();
    }

    /**
     * Obter transferência por ID
     */
    async obterTransferenciaPorId(cod_transferencia: number): Promise<TransferenciaBem | null> {
        return this.transferenciaRepository.findById(cod_transferencia);
    }

    /**
     * Listar transferências por bem (histórico)
     */
    async listarTransferenciasPorBem(cod_bem: number): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findByBem(cod_bem);
    }

    /**
     * Listar transferências por local
     */
    async listarTransferenciasPorLocal(cod_local: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findByLocal(cod_local, tipo);
    }

    /**
     * Listar transferências por setor
     */
    async listarTransferenciasPorSetor(cod_setor: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findBySetor(cod_setor, tipo);
    }

    /**
     * Listar transferências por usuário responsável
     */
    async listarTransferenciasPorUsuario(id_usuario: number): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findByUsuario(id_usuario);
    }

    /**
     * Obter estatísticas de transferências
     */
    async obterEstatisticas(): Promise<{
        totalTransferencias: number;
        porStatus: Array<{ status: string; count: number }>;
        executadas: number;
    }> {
        const [todasTransferencias, porStatus] = await Promise.all([
            this.transferenciaRepository.findAll(),
            this.transferenciaRepository.countByStatus()
        ]);

        const estatisticas = {
            totalTransferencias: todasTransferencias.length,
            porStatus,
            executadas: 0
        };

        // Como só temos transferências executadas no novo fluxo
        porStatus.forEach(stat => {
            if (stat.status === 'executada') {
                estatisticas.executadas = stat.count;
            }
        });

        return estatisticas;
    }

    /**
     * Obter estatísticas por período
     */
    async obterEstatisticasPorPeriodo(dataInicio: Date, dataFim: Date): Promise<{
        transferenciasNoPeriodo: number;
        transferencias: TransferenciaBem[];
    }> {
        const [count, transferencias] = await Promise.all([
            this.transferenciaRepository.countByPeriodo(dataInicio, dataFim),
            this.transferenciaRepository.findByPeriodo(dataInicio, dataFim)
        ]);

        return {
            transferenciasNoPeriodo: count,
            transferencias
        };
    }

    /**
     * Obter transferências recentes (para dashboard)
     */
    async obterTransferenciasRecentes(limite: number = 10): Promise<TransferenciaBem[]> {
        const transferencias = await this.transferenciaRepository.findAll();
        return transferencias
            .sort((a, b) => new Date(b.data_transferencia!).getTime() - new Date(a.data_transferencia!).getTime())
            .slice(0, limite);
    }
}
