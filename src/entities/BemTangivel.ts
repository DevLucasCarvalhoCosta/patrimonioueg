import { Entity, Column, ChildEntity } from "typeorm";
import { Bem } from "./Bem";

@ChildEntity("tangivel")
export class BemTangivel extends Bem {
    @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
    peso?: number;

    @Column({ length: 50, nullable: true })
    cor?: string;

    @Column({ length: 100, nullable: true })
    material?: string;

    @Column({ length: 200, nullable: true })
    dimensoes?: string; // comprimento x largura x altura

    @Column({ default: true })
    movimentavel!: boolean;

    @Column({ length: 100, nullable: true })
    fornecedor?: string;

    @Column({ length: 100, nullable: true })
    numero_nota_fiscal?: string;

    @Column({ type: 'date', nullable: true })
    data_garantia?: Date;

    @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
    taxa_depreciacao?: number; // percentual anual
}
