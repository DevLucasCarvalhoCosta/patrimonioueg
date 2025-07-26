import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity('usuario')
export class Usuario {
    @PrimaryGeneratedColumn()
    id_usuario!: number;

    @Column()
    nome!: string;

    @Column()
    cargo!: string;

    @Column({ unique: true })
    email!: string;

    @Column()
    senha!: string;

    @Column()
    telefone!: string;

    @Column()
    cod_setor!: number;

    @Column({ default: 'local' }) // ou 'admin'
    perfil!: 'admin' | 'local';
}
