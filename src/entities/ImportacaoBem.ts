import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";
import { Usuario } from "./Usuario";

export type ImportacaoBemStatus = "PARSED" | "CONFIRMED" | "CANCELLED" | "FAILED";

@Entity('importacao_bem')
@Index(['id_usuario', 'created_at'])
export class ImportacaoBem {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ length: 255 })
    arquivo_nome!: string;

    @Column({ length: 100 })
    arquivo_mime!: string;

    @Column({ length: 500 })
    arquivo_path!: string;

    @Column({
        type: 'enum',
        enum: ['PARSED', 'CONFIRMED', 'CANCELLED', 'FAILED'],
        default: 'PARSED'
    })
    status!: ImportacaoBemStatus;

    @Column({ type: 'int', default: 0 })
    total_linhas!: number;

    @Column({ type: 'int', default: 0 })
    criadas!: number;

    @Column({ type: 'int', default: 0 })
    ignoradas!: number;

    @Column({ type: 'int', default: 0 })
    com_erro!: number;

    @Column({ type: 'int' })
    id_usuario!: number;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    created_at!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    updated_at!: Date;

    // Relacionamentos
    @ManyToOne(() => Usuario, usuario => usuario.importacoes)
    @JoinColumn({ name: 'id_usuario' })
    usuario!: Usuario;

    @OneToMany("ImportacaoBemItem", "importacao", { cascade: true })
    itens!: any[];
}
