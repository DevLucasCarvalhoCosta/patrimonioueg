import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from "typeorm";

@Entity('setor')
export class Setor {
    @PrimaryGeneratedColumn()
    cod_setor!: number;

    @Column({ length: 100 })
    nome_setor!: string;

    @Column({ length: 255, nullable: true })
    descricao?: string;

    @Column({ length: 50, nullable: true })
    sigla?: string;

    @Column({ default: true })
    ativo!: boolean;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    data_criacao!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    data_atualizacao!: Date;

    // Relacionamento com responsável (Usuario)
    @ManyToOne("Usuario", { nullable: true })
    @JoinColumn({ name: 'id_responsavel' })
    responsavel?: any;

    @Column({ nullable: true })
    id_responsavel?: number;

    // Relacionamentos
    @OneToMany("Usuario", "setor")
    usuarios!: any[];

    @OneToMany("Local", "setor")
    locais!: any[];
}
