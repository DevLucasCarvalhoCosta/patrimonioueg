import "reflect-metadata";
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { AppDataSource } from "./config/database";
import authRoutes from "./routes/authRoutes";
import protectedRoutes from "./routes/protectedRoutes";

// Inicializar o servidor Express
const app = express();
app.use(cors());
app.use(express.json());

// Rotas
app.get("/", (_req, res) => {
  res.send("🚀 Servidor PatrimônioUEG rodando com sucesso teste envio PR!");
});

app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);

const PORT = process.env.PORT || 3000;

// Inicializar banco de dados e servidor
AppDataSource.initialize()
  .then(() => {
    console.log("📦 Banco de dados conectado com sucesso!");

    app.listen(PORT, () => {
      console.log(`🚀 Servidor está rodando na porta ${PORT}`);
      console.log(`📋 Rotas disponíveis:`);
      console.log(`   POST /api/auth/login - Login de usuário`);
      console.log(`   POST /api/auth/register - Cadastro de usuário`);
      console.log(`   GET  /api/perfil - Perfil do usuário (autenticado)`);
      console.log(`   GET  /api/admin/usuarios - Lista usuários (admin)`);
    });
  })
  .catch((error) => {
    console.error("❌ Erro ao conectar com o banco de dados:", error);
  });
