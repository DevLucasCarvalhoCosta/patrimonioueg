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

    async solicitarTransferencia(dadosTransferencia: {
        cod_bem: number;
        cod_local_destino: number;
        id_usuario_solicitante: number;
        motivo?: string;
        observacoes_origem?: string;
        estado_conservacao_origem?: string;
    }): Promise<TransferenciaBem> {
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

        // Validar se o usuário existe
        const usuarioSolicitante = await this.usuarioRepository.findById(dadosTransferencia.id_usuario_solicitante);
        if (!usuarioSolicitante) {
            throw new Error("Usuário solicitante não encontrado");
        }

        // Verificar se não há transferência pendente para este bem
        const transferenciasPendentes = await this.transferenciaRepository.findByBem(dadosTransferencia.cod_bem);
        const temPendente = transferenciasPendentes.some(t => t.status === 'pendente' || t.status === 'aprovada');
        if (temPendente) {
            throw new Error("Este bem já possui uma transferência pendente ou aprovada");
        }

        // Criar a transferência
        const transferencia = await this.transferenciaRepository.create({
            cod_bem: dadosTransferencia.cod_bem,
            cod_local_origem: bem.cod_local,
            cod_local_destino: dadosTransferencia.cod_local_destino,
            id_usuario_solicitante: dadosTransferencia.id_usuario_solicitante,
            motivo: dadosTransferencia.motivo,
            observacoes_origem: dadosTransferencia.observacoes_origem,
            estado_conservacao_origem: dadosTransferencia.estado_conservacao_origem || bem.estado_conservacao,
            status: 'pendente'
        });

        return transferencia;
    }

    async aprovarTransferencia(cod_transferencia: number, dadosAprovacao: {
        id_usuario_aprovador: number;
        observacoes_aprovacao?: string;
        observacoes_destino?: string;
        estado_conservacao_destino?: string;
    }): Promise<TransferenciaBem> {
        const transferencia = await this.transferenciaRepository.findById(cod_transferencia);
        if (!transferencia) {
            throw new Error("Transferência não encontrada");
        }

        if (transferencia.status !== 'pendente') {
            throw new Error("Apenas transferências pendentes podem ser aprovadas");
        }

        // Validar se o usuário aprovador existe
        const usuarioAprovador = await this.usuarioRepository.findById(dadosAprovacao.id_usuario_aprovador);
        if (!usuarioAprovador) {
            throw new Error("Usuário aprovador não encontrado");
        }

        // Atualizar a transferência
        const transferenciaAtualizada = await this.transferenciaRepository.update(cod_transferencia, {
            status: 'aprovada',
            id_usuario_aprovador: dadosAprovacao.id_usuario_aprovador,
            observacoes_aprovacao: dadosAprovacao.observacoes_aprovacao,
            observacoes_destino: dadosAprovacao.observacoes_destino,
            estado_conservacao_destino: dadosAprovacao.estado_conservacao_destino || transferencia.estado_conservacao_origem,
            data_aprovacao: new Date()
        });

        return transferenciaAtualizada!;
    }

    async executarTransferencia(cod_transferencia: number): Promise<TransferenciaBem> {
        const transferencia = await this.transferenciaRepository.findById(cod_transferencia);
        if (!transferencia) {
            throw new Error("Transferência não encontrada");
        }

        if (transferencia.status !== 'aprovada') {
            throw new Error("Apenas transferências aprovadas podem ser executadas");
        }

        // Verificar se o bem ainda existe e está ativo
        const bem = await this.bemRepository.findById(transferencia.cod_bem);
        if (!bem || bem.status !== 'ativo') {
            throw new Error("Bem não encontrado ou não está mais ativo");
        }

        // Verificar se o bem ainda está no local de origem
        if (bem.cod_local !== transferencia.cod_local_origem) {
            throw new Error("O bem não está mais no local de origem da transferência");
        }

        // Atualizar o local do bem
        await this.bemRepository.update(transferencia.cod_bem, {
            cod_local: transferencia.cod_local_destino,
            estado_conservacao: transferencia.estado_conservacao_destino || bem.estado_conservacao
        });

        // Marcar a transferência como executada
        const transferenciaAtualizada = await this.transferenciaRepository.update(cod_transferencia, {
            status: 'executada',
            data_execucao: new Date()
        });

        return transferenciaAtualizada!;
    }

    async rejeitarTransferencia(cod_transferencia: number, dadosRejeicao: {
        id_usuario_aprovador: number;
        observacoes_aprovacao: string;
    }): Promise<TransferenciaBem> {
        const transferencia = await this.transferenciaRepository.findById(cod_transferencia);
        if (!transferencia) {
            throw new Error("Transferência não encontrada");
        }

        if (transferencia.status !== 'pendente') {
            throw new Error("Apenas transferências pendentes podem ser rejeitadas");
        }

        // Validar se o usuário aprovador existe
        const usuarioAprovador = await this.usuarioRepository.findById(dadosRejeicao.id_usuario_aprovador);
        if (!usuarioAprovador) {
            throw new Error("Usuário aprovador não encontrado");
        }

        const transferenciaAtualizada = await this.transferenciaRepository.update(cod_transferencia, {
            status: 'rejeitada',
            id_usuario_aprovador: dadosRejeicao.id_usuario_aprovador,
            observacoes_aprovacao: dadosRejeicao.observacoes_aprovacao,
            data_aprovacao: new Date()
        });

        return transferenciaAtualizada!;
    }

    async cancelarTransferencia(cod_transferencia: number, id_usuario: number, motivo?: string): Promise<TransferenciaBem> {
        const transferencia = await this.transferenciaRepository.findById(cod_transferencia);
        if (!transferencia) {
            throw new Error("Transferência não encontrada");
        }

        if (!['pendente', 'aprovada'].includes(transferencia.status)) {
            throw new Error("Apenas transferências pendentes ou aprovadas podem ser canceladas");
        }

        // Verificar se o usuário tem permissão para cancelar (solicitante ou admin)
        const usuario = await this.usuarioRepository.findById(id_usuario);
        if (!usuario) {
            throw new Error("Usuário não encontrado");
        }

        if (transferencia.id_usuario_solicitante !== id_usuario && usuario.perfil !== 'admin') {
            throw new Error("Apenas o solicitante ou um administrador podem cancelar a transferência");
        }

        const transferenciaAtualizada = await this.transferenciaRepository.update(cod_transferencia, {
            status: 'cancelada',
            observacoes_aprovacao: motivo || 'Transferência cancelada',
            data_cancelamento: new Date()
        });

        return transferenciaAtualizada!;
    }

    async listarTransferencias(): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findAll();
    }

    async obterTransferenciaPorId(cod_transferencia: number): Promise<TransferenciaBem | null> {
        return this.transferenciaRepository.findById(cod_transferencia);
    }

    async listarTransferenciasPorStatus(status: string): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findByStatus(status);
    }

    async listarTransferenciasPorBem(cod_bem: number): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findByBem(cod_bem);
    }

    async listarTransferenciasPorLocal(cod_local: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findByLocal(cod_local, tipo);
    }

    async listarTransferenciasPorSetor(cod_setor: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findBySetor(cod_setor, tipo);
    }

    async listarTransferenciasPorUsuario(id_usuario: number, tipo: 'solicitante' | 'aprovador' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findByUsuario(id_usuario, tipo);
    }

    async listarTransferenciasPendentes(): Promise<TransferenciaBem[]> {
        return this.transferenciaRepository.findPendentes();
    }

    async obterEstatisticas(): Promise<{
        totalTransferencias: number;
        porStatus: Array<{ status: string; count: number }>;
        pendentes: number;
        aprovadas: number;
        executadas: number;
        canceladas: number;
        rejeitadas: number;
    }> {
        const [todasTransferencias, porStatus] = await Promise.all([
            this.transferenciaRepository.findAll(),
            this.transferenciaRepository.countByStatus()
        ]);

        const estatisticas = {
            totalTransferencias: todasTransferencias.length,
            porStatus,
            pendentes: 0,
            aprovadas: 0,
            executadas: 0,
            canceladas: 0,
            rejeitadas: 0
        };

        // Calcular contadores específicos
        porStatus.forEach(stat => {
            switch (stat.status) {
                case 'pendente':
                    estatisticas.pendentes = stat.count;
                    break;
                case 'aprovada':
                    estatisticas.aprovadas = stat.count;
                    break;
                case 'executada':
                    estatisticas.executadas = stat.count;
                    break;
                case 'cancelada':
                    estatisticas.canceladas = stat.count;
                    break;
                case 'rejeitada':
                    estatisticas.rejeitadas = stat.count;
                    break;
            }
        });

        return estatisticas;
    }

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
}
