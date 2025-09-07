import "reflect-metadata";
import express from "express";
import path from "path";
import cors from "cors";
import { AppDataSource } from "./config/database";
import authRoutes from "./routes/authRoutes";
import protectedRoutes from "./routes/protectedRoutes";
import publicRoutes from "./routes/publicRoutes";
import importacaoLoteRoutes from "./routes/importacaoLoteRoutes";
import testRoutes from "./routes/testRoutes";
import { CONFIG } from "./config/env";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import { CategoriaController } from "./controllers/CategoriaController";
import { LocalController } from "./controllers/LocalController";

// Inicializar o servidor Express
const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
const UPLOAD_DIR = CONFIG.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(UPLOAD_DIR));

// LOG GLOBAL para rastrear TODAS as requisições
app.use((req, res, next) => {
    console.log(`🌍 GLOBAL: ${req.method} ${req.path} - URL: ${req.url} - OriginalUrl: ${req.originalUrl}`);
    next();
});

// Rotas
app.get("/", (_req, res) => {
  res.send("🚀 Servidor PatrimônioUEG rodando com sucesso");
});

app.get('/healthz', (_req, res) => {
  res.json({ ok: true, env: CONFIG.NODE_ENV });
});

app.use("/api/auth", authRoutes);
// Public routes PRIMEIRO (para /bens/tangiveis ser acessível publicamente)
app.use("/api/public", publicRoutes);
app.use("/api", publicRoutes);
app.use("/", publicRoutes);
// Rotas protegidas DEPOIS (para não interceptar rotas públicas)
app.use("/api", protectedRoutes);
app.use("/api", importacaoLoteRoutes);
app.use("/api/test", testRoutes);

// Compat: aliases públicos sem autenticação (para manter URLs antigas)
const categoriaPublicAlias = new CategoriaController();
app.get("/api/categorias", (req, res) => categoriaPublicAlias.listarCategorias(req, res));
app.get("/api/categorias/:cod_categoria", (req, res) => categoriaPublicAlias.obterCategoria(req, res));

const localPublicAlias = new LocalController();
app.get("/api/locais", (req, res) => localPublicAlias.listarLocais(req, res));
app.get("/api/locais/:cod_local", (req, res) => localPublicAlias.obterLocal(req, res));

const PORT = CONFIG.PORT;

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

// Middlewares finais
app.use(notFoundHandler);
app.use(errorHandler);
