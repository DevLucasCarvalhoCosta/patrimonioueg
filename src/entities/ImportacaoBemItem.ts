import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from "typeorm";
import { ImportacaoBem } from "./ImportacaoBem";

export type ImportacaoBemItemStatus = "PENDING" | "READY" | "DUPLICATE" | "ERROR" | "CREATED";

@Entity('importacao_bem_item')
@Index(['importacao_id', 'row_index'])
@Index(['numero_patrimonio'])
@Index(['status'])
export class ImportacaoBemItem {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'uuid' })
    importacao_id!: string;

    @Column({ type: 'int' })
    row_index!: number;

    // Campos extraídos do PDF
    @Column({ length: 255, nullable: true })
    local_nome?: string;

    @Column({ length: 500, nullable: true })
    descricao?: string;

    @Column({ length: 100, nullable: true })
    especie?: string;

    @Column({ length: 200, nullable: true })
    classe?: string;

    @Column({ length: 50, nullable: true })
    numero_patrimonio?: string;

    @Column({ length: 100, nullable: true })
    numero_serie?: string;

    @Column({ length: 100, nullable: true })
    marca?: string;

    @Column({ length: 50, nullable: true })
    estado_conservacao?: string;

    @Column({ length: 50, nullable: true })
    valor_atual_raw?: string;

    @Column({ length: 50, nullable: true })
    valor_aquisicao_raw?: string;

    @Column({ type: 'decimal', precision: 14, scale: 2, nullable: true })
    valor_atual?: number;

    @Column({ type: 'decimal', precision: 14, scale: 2, nullable: true })
    valor_aquisicao?: number;

    // Campos de normalização
    @Column({ type: 'int', nullable: true })
    cod_categoria?: number;

    @Column({ type: 'int', nullable: true })
    cod_local?: number;

    @Column({
        type: 'enum',
        enum: ['PENDING', 'READY', 'DUPLICATE', 'ERROR', 'CREATED'],
        default: 'PENDING'
    })
    status!: ImportacaoBemItemStatus;

    @Column({ type: 'text', nullable: true })
    mensagem_erro?: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    created_at!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    updated_at!: Date;

    // Relacionamentos
    @ManyToOne(() => ImportacaoBem, importacao => importacao.itens, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'importacao_id' })
    importacao!: ImportacaoBem;
}
