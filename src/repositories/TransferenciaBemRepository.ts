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
                'usuarioResponsavel',
                'bem.categoria',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_transferencia: 'DESC' }
        });
    }

    async findById(cod_transferencia: number): Promise<TransferenciaBem | null> {
        return this.repository.findOne({
            where: { cod_transferencia },
            relations: [
                'bem', 
                'localOrigem', 
                'localDestino', 
                'usuarioResponsavel',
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
                'usuarioResponsavel',
                'bem.categoria',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_transferencia: 'DESC' }
        });
    }

    async findByBem(cod_bem: number): Promise<TransferenciaBem[]> {
        return this.repository.find({
            where: { cod_bem },
            relations: [
                'bem', 
                'localOrigem', 
                'localDestino', 
                'usuarioResponsavel',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_transferencia: 'DESC' }
        });
    }

    async findByLocal(cod_local: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        const queryBuilder = this.repository.createQueryBuilder('transferencia')
            .leftJoinAndSelect('transferencia.bem', 'bem')
            .leftJoinAndSelect('transferencia.localOrigem', 'localOrigem')
            .leftJoinAndSelect('transferencia.localDestino', 'localDestino')
            .leftJoinAndSelect('transferencia.usuarioResponsavel', 'usuarioResponsavel')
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
            .orderBy('transferencia.data_transferencia', 'DESC')
            .getMany();
    }

    async findBySetor(cod_setor: number, tipo: 'origem' | 'destino' | 'ambos' = 'ambos'): Promise<TransferenciaBem[]> {
        const queryBuilder = this.repository.createQueryBuilder('transferencia')
            .leftJoinAndSelect('transferencia.bem', 'bem')
            .leftJoinAndSelect('transferencia.localOrigem', 'localOrigem')
            .leftJoinAndSelect('transferencia.localDestino', 'localDestino')
            .leftJoinAndSelect('transferencia.usuarioResponsavel', 'usuarioResponsavel')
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
            .orderBy('transferencia.data_transferencia', 'DESC')
            .getMany();
    }

    async findByUsuario(id_usuario: number): Promise<TransferenciaBem[]> {
        const queryBuilder = this.repository.createQueryBuilder('transferencia')
            .leftJoinAndSelect('transferencia.bem', 'bem')
            .leftJoinAndSelect('transferencia.localOrigem', 'localOrigem')
            .leftJoinAndSelect('transferencia.localDestino', 'localDestino')
            .leftJoinAndSelect('transferencia.usuarioResponsavel', 'usuarioResponsavel')
            .leftJoinAndSelect('bem.categoria', 'categoria')
            .leftJoinAndSelect('localOrigem.setor', 'setorOrigem')
            .leftJoinAndSelect('localDestino.setor', 'setorDestino');

        queryBuilder.where('transferencia.id_usuario_responsavel = :id_usuario', { id_usuario });

        return queryBuilder
            .orderBy('transferencia.data_transferencia', 'DESC')
            .getMany();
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
            .where('transferencia.data_transferencia >= :dataInicio', { dataInicio })
            .andWhere('transferencia.data_transferencia <= :dataFim', { dataFim })
            .getCount();

        return result;
    }

    async findByPeriodo(dataInicio: Date, dataFim: Date): Promise<TransferenciaBem[]> {
        return this.repository.createQueryBuilder('transferencia')
            .leftJoinAndSelect('transferencia.bem', 'bem')
            .leftJoinAndSelect('transferencia.localOrigem', 'localOrigem')
            .leftJoinAndSelect('transferencia.localDestino', 'localDestino')
            .leftJoinAndSelect('transferencia.usuarioResponsavel', 'usuarioResponsavel')
            .leftJoinAndSelect('bem.categoria', 'categoria')
            .leftJoinAndSelect('localOrigem.setor', 'setorOrigem')
            .leftJoinAndSelect('localDestino.setor', 'setorDestino')
            .where('transferencia.data_transferencia >= :dataInicio', { dataInicio })
            .andWhere('transferencia.data_transferencia <= :dataFim', { dataFim })
            .orderBy('transferencia.data_transferencia', 'DESC')
            .getMany();
    }

    async findRecentes(limite: number): Promise<TransferenciaBem[]> {
        return this.repository.find({
            relations: [
                'bem',
                'localOrigem',
                'localDestino',
                'usuarioResponsavel',
                'bem.categoria',
                'localOrigem.setor',
                'localDestino.setor'
            ],
            order: { data_transferencia: 'DESC' },
            take: limite
        });
    }
}
