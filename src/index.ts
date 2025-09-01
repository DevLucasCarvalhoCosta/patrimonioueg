import "reflect-metadata";
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import cors from "cors";
import { AppDataSource } from "./config/database";
import authRoutes from "./routes/authRoutes";
import protectedRoutes from "./routes/protectedRoutes";
import publicRoutes from "./routes/publicRoutes";
import importacaoRoutes from "./routes/importacaoRoutes";
import testRoutes from "./routes/testRoutes";

// Inicializar o servidor Express
const app = express();
app.use(cors());
// Increase body parser limits to support larger payloads (e.g., importação PDFs metadata)
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
// Servir arquivos estáticos de uploads usando diretório configurável via .env
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(UPLOAD_DIR));

// Rotas
app.get("/", (_req, res) => {
  res.send("🚀 Servidor PatrimônioUEG rodando com sucesso");
});

app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api", protectedRoutes);
app.use("/api", importacaoRoutes);
app.use("/api/test", testRoutes);
// Também expor rotas públicas sob /api para compatibilidade (ex.: /api/categorias)
app.use("/api", publicRoutes);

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
