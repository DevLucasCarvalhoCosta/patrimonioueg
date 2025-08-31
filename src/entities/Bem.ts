import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, TableInheritance, Index } from "typeorm";
import { Local } from "./Local";
import { Categoria } from "./Categoria";

@Entity('bem')
@TableInheritance({ column: { type: "varchar", name: "tipo_bem" } })
@Index(['numero_patrimonio'], { unique: true })
export class Bem {
    @PrimaryGeneratedColumn()
    cod_bem!: number;

    @Column({ length: 50 })
    numero_patrimonio!: string;

    @Column({ length: 200 })
    nome_bem!: string;

    @Column({ length: 500, nullable: true })
    descricao?: string;

    @Column({ length: 100, nullable: true })
    marca?: string;

    @Column({ length: 100, nullable: true })
    modelo?: string;

    @Column({ length: 100, nullable: true })
    numero_serie?: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    valor_aquisicao?: number;

    @Column({ type: 'date', nullable: true })
    data_aquisicao?: Date;

    @Column({ length: 50, default: 'ativo' })
    status!: string; // ativo, inativo, baixado, manutenção

    @Column({ length: 50, default: 'bom' })
    estado_conservacao!: string; // novo, bom, regular, ruim

    @Column({ length: 255, nullable: true })
    observacoes?: string;

    // Imagens do bem (armazenar caminhos relativos)
    @Column({ length: 255, nullable: true })
    imagem1?: string;

    @Column({ length: 255, nullable: true })
    imagem2?: string;

    @Column({ length: 255, nullable: true })
    imagem3?: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    data_criacao!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    data_atualizacao!: Date;

    // Relacionamentos
    @ManyToOne(() => Local, local => local.bens)
    @JoinColumn({ name: 'cod_local' })
    local!: Local;

    @Column()
    cod_local!: number;

    @ManyToOne(() => Categoria, categoria => categoria.bens)
    @JoinColumn({ name: 'cod_categoria' })
    categoria!: Categoria;

    @Column()
    cod_categoria!: number;
}
