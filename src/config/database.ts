import "reflect-metadata";
import { config } from "dotenv";
config();

import { DataSource } from "typeorm";
import { Usuario } from "../entities/Usuario";


export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "password",
    database: process.env.DB_DATABASE || "patrimonioueg",
    synchronize: true, // Em produção, use migrations
    logging: false,
    entities: [Usuario],
    migrations: [],
    subscribers: [],
});
