import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Setor } from "./Setor";

@Entity("usuario")
export class Usuario {
  @PrimaryGeneratedColumn()
  id_usuario!: number;

  @Column({ length: 200 })
  nome!: string;

  @Column({ length: 100 })
  cargo!: string;

  @Column({ unique: true, length: 150 })
  email!: string;

  @Column({ length: 255 })
  senha!: string;

  @Column({ default: true })
  senha_temporaria!: boolean;

  @Column({ type: "timestamp", nullable: true })
  primeiro_login?: Date;

  @Column({ length: 20, nullable: true })
  telefone?: string;

  @Column({ default: "local" })
  perfil!: "admin" | "local";

  @Column({ default: true })
  ativo!: boolean;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  data_criacao!: Date;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
  data_atualizacao!: Date;

  @ManyToOne(() => Setor, (setor) => setor.usuarios)
  @JoinColumn({ name: "cod_setor" })
  setor!: Setor;

  @Column()
  cod_setor!: number;
}
