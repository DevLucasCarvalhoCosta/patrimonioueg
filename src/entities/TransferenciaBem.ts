import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Bem } from "./Bem";
import { Local } from "./Local";
import { Usuario } from "./Usuario";

@Entity('transferencia_bem')
export class TransferenciaBem {
    @PrimaryGeneratedColumn()
    cod_transferencia!: number;

    // Bem sendo transferido
    @ManyToOne(() => Bem, bem => bem, { nullable: false })
    @JoinColumn({ name: 'cod_bem' })
    bem!: Bem;

    @Column()
    cod_bem!: number;

    // Local de origem
    @ManyToOne(() => Local, local => local, { nullable: false })
    @JoinColumn({ name: 'cod_local_origem' })
    localOrigem!: Local;

    @Column()
    cod_local_origem!: number;

    // Local de destino
    @ManyToOne(() => Local, local => local, { nullable: false })
    @JoinColumn({ name: 'cod_local_destino' })
    localDestino!: Local;

    @Column()
    cod_local_destino!: number;

    // Usuário que solicitou a transferência
    @ManyToOne(() => Usuario, usuario => usuario, { nullable: false })
    @JoinColumn({ name: 'id_usuario_solicitante' })
    usuarioSolicitante!: Usuario;

    @Column()
    id_usuario_solicitante!: number;

    // Usuário que aprovou/executou a transferência (se diferente do solicitante)
    @ManyToOne(() => Usuario, usuario => usuario, { nullable: true })
    @JoinColumn({ name: 'id_usuario_aprovador' })
    usuarioAprovador?: Usuario;

    @Column({ nullable: true })
    id_usuario_aprovador?: number;

    @Column({ length: 20, default: 'pendente' })
    status!: 'pendente' | 'aprovada' | 'executada' | 'cancelada' | 'rejeitada';

    @Column({ length: 500, nullable: true })
    motivo?: string;

    @Column({ length: 500, nullable: true })
    observacoes_origem?: string;

    @Column({ length: 500, nullable: true })
    observacoes_destino?: string;

    @Column({ length: 500, nullable: true })
    observacoes_aprovacao?: string;

    // Dados do bem no momento da transferência para auditoria
    @Column({ length: 50, nullable: true })
    estado_conservacao_origem?: string;

    @Column({ length: 50, nullable: true })
    estado_conservacao_destino?: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    data_solicitacao!: Date;

    @Column({ type: 'timestamp', nullable: true })
    data_aprovacao?: Date;

    @Column({ type: 'timestamp', nullable: true })
    data_execucao?: Date;

    @Column({ type: 'timestamp', nullable: true })
    data_cancelamento?: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    data_criacao!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    data_atualizacao!: Date;
}
