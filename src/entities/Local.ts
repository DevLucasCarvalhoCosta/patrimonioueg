import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from "typeorm";
import { Setor } from "./Setor";

@Entity('local')
export class Local {
    @PrimaryGeneratedColumn()
    cod_local!: number;

    @Column({ length: 100 })
    nome_local!: string;

    @Column({ length: 50, nullable: true })
    tipo_local?: string; // sala, laboratório, auditório, etc.

    @Column({ length: 255, nullable: true })
    descricao?: string;

    @Column({ length: 50, nullable: true })
    andar?: string;

    @Column({ length: 50, nullable: true })
    bloco?: string;

    @Column({ default: true })
    ativo!: boolean;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    data_criacao!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    data_atualizacao!: Date;

    // Relacionamentos
    @ManyToOne(() => Setor, setor => setor.locais)
    @JoinColumn({ name: 'cod_setor' })
    setor!: Setor;

    @Column()
    cod_setor!: number;

    @OneToMany("Bem", "local")
    bens!: any[];
}
