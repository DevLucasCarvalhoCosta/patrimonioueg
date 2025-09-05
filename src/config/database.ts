import { DataSource } from "typeorm";
import { Usuario } from "../entities/Usuario";
import { Setor } from "../entities/Setor";
import { Local } from "../entities/Local";
import { Categoria } from "../entities/Categoria";
import { Bem } from "../entities/Bem";
import { BemTangivel } from "../entities/BemTangivel";
import { BemIntangivel } from "../entities/BemIntangivel";
import { TransferenciaBem } from "../entities/TransferenciaBem";
import { CONFIG } from "./env";

const isDev = CONFIG.isDev;

export const AppDataSource = new DataSource({
    type: "postgres",
    host: CONFIG.DB_HOST,
    port: CONFIG.DB_PORT,
    username: CONFIG.DB_USERNAME,
    password: CONFIG.DB_PASSWORD,
    database: CONFIG.DB_DATABASE,
    synchronize: false, // Usar migrations em vez de synchronize
    // Dropar schema apenas quando explicitamente habilitado em dev (NUNCA em prod)
    dropSchema: isDev && CONFIG.DB_DROP_SCHEMA,
    logging: isDev,
    entities: [Usuario, Setor, Local, Categoria, Bem, BemTangivel, BemIntangivel, TransferenciaBem],
    migrations: [
        CONFIG.NODE_ENV === "development" 
            ? "src/migrations/*.ts" 
            : "dist/migrations/*.js"
    ],
    subscribers: [],
    migrationsRun: true,
});
