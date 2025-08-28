import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { TransferenciaBem } from "../entities/TransferenciaBem";

export class TransferenciaBemRepository {
    private repository: Repository<TransferenciaBem>;

    constructor() {
        this.repository = AppDataSource.getRepository(TransferenciaBem);
    }

    async create(transferenciaData: Partial<TransferenciaBem>): Promise<TransferenciaBem> {
        const transferencia = this.repository.create(transferenciaData);
        return this.repository.save(transferencia);
    }

    async findAll(): Promise<TransferenciaBem[]> {
        return this.repository.find({
            relations: [
                'bem', 
                'localOrigem', 
                'localDestino', 
                'usuarioSolicitante', 
                'usuarioAprovador',
                'bem.categoria',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_solicitacao: 'DESC' }
        });
    }

    async findById(cod_transferencia: number): Promise<TransferenciaBem | null> {
        return this.repository.findOne({
            where: { cod_transferencia },
            relations: [
                'bem', 
                'localOrigem', 
                'localDestino', 
                'usuarioSolicitante', 
                'usuarioAprovador',
                'bem.categoria',
                'localOrigem.setor',
                'localDestino.setor'
            ]
        });
    }

    async findByStatus(status: string): Promise<TransferenciaBem[]> {
        return this.repository.find({
            where: { status: status as any },
            relations: [
                'bem', 
                'localOrigem', 
                'localDestino', 
                'usuarioSolicitante', 
                'usuarioAprovador',
                'bem.categoria',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_solicitacao: 'DESC' }
        });
    }

    async findByBem(cod_bem: number): Promise<TransferenciaBem[]> {
        return this.repository.find({
            where: { cod_bem },
            relations: [
                'bem', 
                'localOrigem', 
                'localDestino', 
                'usuarioSolicitante', 
                'usuarioAprovador',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_solicitacao: 'DESC' }
        });
    }

    async findByLocal(cod_local: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        const queryBuilder = this.repository.createQueryBuilder('transferencia')
            .leftJoinAndSelect('transferencia.bem', 'bem')
            .leftJoinAndSelect('transferencia.localOrigem', 'localOrigem')
            .leftJoinAndSelect('transferencia.localDestino', 'localDestino')
            .leftJoinAndSelect('transferencia.usuarioSolicitante', 'usuarioSolicitante')
            .leftJoinAndSelect('transferencia.usuarioAprovador', 'usuarioAprovador')
            .leftJoinAndSelect('bem.categoria', 'categoria')
            .leftJoinAndSelect('localOrigem.setor', 'setorOrigem')
            .leftJoinAndSelect('localDestino.setor', 'setorDestino');

        if (tipo === 'origem') {
            queryBuilder.where('transferencia.cod_local_origem = :cod_local', { cod_local });
        } else if (tipo === 'destino') {
            queryBuilder.where('transferencia.cod_local_destino = :cod_local', { cod_local });
        } else {
            queryBuilder.where('transferencia.cod_local_origem = :cod_local OR transferencia.cod_local_destino = :cod_local', { cod_local });
        }

        return queryBuilder
            .orderBy('transferencia.data_solicitacao', 'DESC')
            .getMany();
    }

    async findBySetor(cod_setor: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        const queryBuilder = this.repository.createQueryBuilder('transferencia')
            .leftJoinAndSelect('transferencia.bem', 'bem')
            .leftJoinAndSelect('transferencia.localOrigem', 'localOrigem')
            .leftJoinAndSelect('transferencia.localDestino', 'localDestino')
            .leftJoinAndSelect('transferencia.usuarioSolicitante', 'usuarioSolicitante')
            .leftJoinAndSelect('transferencia.usuarioAprovador', 'usuarioAprovador')
            .leftJoinAndSelect('bem.categoria', 'categoria')
            .leftJoinAndSelect('localOrigem.setor', 'setorOrigem')
            .leftJoinAndSelect('localDestino.setor', 'setorDestino');

        if (tipo === 'origem') {
            queryBuilder.where('setorOrigem.cod_setor = :cod_setor', { cod_setor });
        } else if (tipo === 'destino') {
            queryBuilder.where('setorDestino.cod_setor = :cod_setor', { cod_setor });
        } else {
            queryBuilder.where('setorOrigem.cod_setor = :cod_setor OR setorDestino.cod_setor = :cod_setor', { cod_setor });
        }

        return queryBuilder
            .orderBy('transferencia.data_solicitacao', 'DESC')
            .getMany();
    }

    async findByUsuario(id_usuario: number, tipo: 'solicitante' | 'aprovador' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        const queryBuilder = this.repository.createQueryBuilder('transferencia')
            .leftJoinAndSelect('transferencia.bem', 'bem')
            .leftJoinAndSelect('transferencia.localOrigem', 'localOrigem')
            .leftJoinAndSelect('transferencia.localDestino', 'localDestino')
            .leftJoinAndSelect('transferencia.usuarioSolicitante', 'usuarioSolicitante')
            .leftJoinAndSelect('transferencia.usuarioAprovador', 'usuarioAprovador')
            .leftJoinAndSelect('bem.categoria', 'categoria')
            .leftJoinAndSelect('localOrigem.setor', 'setorOrigem')
            .leftJoinAndSelect('localDestino.setor', 'setorDestino');

        if (tipo === 'solicitante') {
            queryBuilder.where('transferencia.id_usuario_solicitante = :id_usuario', { id_usuario });
        } else if (tipo === 'aprovador') {
            queryBuilder.where('transferencia.id_usuario_aprovador = :id_usuario', { id_usuario });
        } else {
            queryBuilder.where('transferencia.id_usuario_solicitante = :id_usuario OR transferencia.id_usuario_aprovador = :id_usuario', { id_usuario });
        }

        return queryBuilder
            .orderBy('transferencia.data_solicitacao', 'DESC')
            .getMany();
    }

    async findPendentes(): Promise<TransferenciaBem[]> {
        return this.findByStatus('pendente');
    }

    async update(cod_transferencia: number, transferenciaData: Partial<TransferenciaBem>): Promise<TransferenciaBem | null> {
        await this.repository.update(cod_transferencia, transferenciaData);
        return this.findById(cod_transferencia);
    }

    async delete(cod_transferencia: number): Promise<void> {
        await this.repository.delete(cod_transferencia);
    }

    // Estatísticas
    async countByStatus(): Promise<Array<{ status: string; count: number }>> {
        const result = await this.repository
            .createQueryBuilder('transferencia')
            .select('transferencia.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('transferencia.status')
            .orderBy('count', 'DESC')
            .getRawMany();

        return result.map((r: any) => ({ 
            status: r.status, 
            count: parseInt(r.count) 
        }));
    }

    async countByPeriodo(dataInicio: Date, dataFim: Date): Promise<number> {
        const result = await this.repository
            .createQueryBuilder('transferencia')
            .where('transferencia.data_solicitacao >= :dataInicio', { dataInicio })
            .andWhere('transferencia.data_solicitacao <= :dataFim', { dataFim })
            .getCount();

        return result;
    }

    async findByPeriodo(dataInicio: Date, dataFim: Date): Promise<TransferenciaBem[]> {
        return this.repository.find({
            where: {
                data_solicitacao: this.repository.createQueryBuilder()
                    .where('data_solicitacao >= :dataInicio AND data_solicitacao <= :dataFim', { dataInicio, dataFim })
                    .getQuery() as any
            },
            relations: [
                'bem', 
                'localOrigem', 
                'localDestino', 
                'usuarioSolicitante', 
                'usuarioAprovador',
                'bem.categoria',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_solicitacao: 'DESC' }
        });
    }
}
