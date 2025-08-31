import "reflect-metadata";
import { config } from "dotenv";
config();

import { DataSource } from "typeorm";
import { Usuario } from "../entities/Usuario";
import { Setor } from "../entities/Setor";
import { Local } from "../entities/Local";
import { Categoria } from "../entities/Categoria";
import { Bem } from "../entities/Bem";
import { BemTangivel } from "../entities/BemTangivel";
import { BemIntangivel } from "../entities/BemIntangivel";
import { TransferenciaBem } from "../entities/TransferenciaBem";
import { ImportacaoBem } from "../entities/ImportacaoBem";
import { ImportacaoBemItem } from "../entities/ImportacaoBemItem";

const isDev = process.env.NODE_ENV === "development";

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "password",
    database: process.env.DB_DATABASE || "patrimonioueg",
    synchronize: false, // Usar migrations em vez de synchronize
    // Dropar schema apenas quando explicitamente habilitado em dev (NUNCA em prod)
    dropSchema: isDev && process.env.DB_DROP_SCHEMA === "true",
    logging: isDev,
    entities: [Usuario, Setor, Local, Categoria, Bem, BemTangivel, BemIntangivel, TransferenciaBem, ImportacaoBem, ImportacaoBemItem],
    migrations: [
        process.env.NODE_ENV === "development" 
            ? "src/migrations/*.ts" 
            : "dist/migrations/*.js"
    ],
    subscribers: [],
    migrationsRun: true,
});
