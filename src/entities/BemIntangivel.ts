import { Entity, Column, ChildEntity } from "typeorm";
import { Bem } from "./Bem";

@ChildEntity("intangivel")
export class BemIntangivel extends Bem {
    @Column({ length: 100, nullable: true })
    tipo_licenca?: string; // perpétua, temporária, subscription

    @Column({ type: 'date', nullable: true })
    data_vencimento_licenca?: Date;

    @Column({ length: 100, nullable: true })
    versao?: string;

    @Column({ length: 200, nullable: true })
    desenvolvedor?: string;

    @Column({ length: 500, nullable: true })
    chave_licenca?: string;

    @Column({ type: 'integer', nullable: true })
    numero_usuarios_licenciados?: number;

    @Column({ length: 100, nullable: true })
    plataforma?: string; // Windows, Linux, Mac, Web, etc.

    @Column({ length: 200, nullable: true })
    requisitos_sistema?: string;

    @Column({ default: false })
    renovacao_automatica!: boolean;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    valor_renovacao?: number;
}
