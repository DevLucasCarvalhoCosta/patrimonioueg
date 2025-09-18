import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";

@Entity('categoria')
export class Categoria {
    @PrimaryGeneratedColumn()
    cod_categoria!: number;

    @Column({ length: 100 })
    nome_categoria!: string;

    @Column({ length: 255, nullable: true })
    descricao?: string;

    @Column({ length: 50, nullable: true })
    codigo_categoria?: string; // código interno para classificação

    @Column({ default: true })
    ativo!: boolean;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    data_criacao!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    data_atualizacao!: Date;
    
    @Column({ length: 255, nullable: true }) imagem1?: string;
    @Column({ length: 255, nullable: true }) imagem2?: string;
    @Column({ length: 255, nullable: true }) imagem3?: string;
    @Column({ length: 255, nullable: true }) imagem4?: string;
    @Column({ length: 255, nullable: true }) imagem5?: string;
    @Column({ length: 255, nullable: true }) imagem6?: string;
    @Column({ length: 255, nullable: true }) imagem7?: string;
    @Column({ length: 255, nullable: true }) imagem8?: string;
    @Column({ length: 255, nullable: true }) imagem9?: string;
    @Column({ length: 255, nullable: true }) imagem10?: string;

    // Relacionamentos
    @OneToMany("Bem", "categoria")
    bens!: any[];
}
