# Relatório Final do Projeto PatrimônioUEG

## 1. Visão Geral do Produto

O PatrimônioUEG é a API responsável por catalogar, controlar e auditar o ciclo de vida dos bens materiais e intangíveis da Universidade Estadual de Goiás. O backend foi construído em Node.js com TypeScript, Express e TypeORM, utilizando PostgreSQL como banco de dados e JWT para autenticação. O objetivo é oferecer rastreabilidade completa dos ativos, desde o cadastro inicial, movimentações, baixas, até a gestão de usuários e importações em massa.

Principais metas atingidas:
- Centralização dos dados de bens, locais, setores e categorias.
- Segurança com perfis *admin* e *local* controlados por JWT (`src/middlewares/authMiddleware.ts`).
- Fluxo simplificado de transferências executadas por administradores (`src/controllers/TransferenciaBemController.ts`).
- Importação em lote com validação, auto-criação de relacionamentos e estatísticas (`src/services/ImportacaoLoteService.ts`).
- Rotas públicas compatíveis para consumo externo e rotas protegidas para operações administrativas (`src/routes`).

## 2. Arquitetura de Software

### 2.1 Stack Tecnológico
- **Node.js 20** + **TypeScript** (`package.json`, `tsconfig.json`).
- **Express 5** como framework HTTP (`src/index.ts`).
- **TypeORM 0.3** para abstração de dados e migrations (`src/config/database.ts`).
- **PostgreSQL** como banco relacional.
- **Multer** para persistência de imagens categoriais (`src/config/upload.ts`).
- **Zod** para validação de payloads em pontos críticos (`src/controllers/AuthController.ts`).

### 2.2 Organização em Camadas
1. **Entrada/Rotas** (`src/routes`): Define agrupamentos públicos, protegidos, de autenticação, transferências e importação.
2. **Controllers** (`src/controllers`): Orquestram validações, traduções HTTP e acionam regras de negócio.
3. **Services** (`src/services`): Contêm a lógica funcional agregando múltiplos repositórios.
4. **Repositories** (`src/repositories`): Operações diretas com o TypeORM.
5. **Entities** (`src/entities`): Mapeamentos das tabelas e herança (tangível/ intangível).
6. **Configurações** (`src/config`): Banco, env, upload.
7. **Scripts utilitários** (`src/scripts`): tarefas operacionais (seed, migrations, testes).

### 2.3 Componentes de Apoio
- **Autenticação**: `src/auth/authService.ts` centraliza geração de tokens e hashing com bcrypt.
- **Middlewares**: `src/middlewares/authMiddleware.ts` controla sessão; `src/middlewares/errorHandler.ts` padroniza respostas de erro.
- **Utilidades**: `src/utils/number.ts` provê conversões seguras para inteiros e parsing de query strings.

## 3. Modelo de Dados

### 3.1 Entidades Principais
- `Usuario` (`src/entities/Usuario.ts`): perfis *admin* ou *local*, rastreia senhas temporárias e timestamps.
- `Setor` (`src/entities/Setor.ts`): unidades administrativas com responsável opcional.
- `Local` (`src/entities/Local.ts`): pontos físicos vinculados a setores.
- `Categoria` (`src/entities/Categoria.ts`): agrupa bens e guarda até 10 imagens.
- `Bem` (`src/entities/Bem.ts`): base para ativos com herança *JOINED* via `@ChildEntity`.
  - `BemTangivel` (`src/entities/BemTangivel.ts`): atributos físicos (peso, cor, nota fiscal).
  - `BemIntangivel` (`src/entities/BemIntangivel.ts`): licenças e informações de softwares.
- `TransferenciaBem` (`src/entities/TransferenciaBem.ts`): histórico de movimentações, sempre com status `executada`.

### 3.2 Regras e Constrangimentos
- Índice único em `numero_patrimonio` garantido por migration `1735689600000-EnsureUniquePatrimonioIndex.ts`.
- Todas as FK são obrigatórias para manter integridade (local, setor, categoria, usuário responsável).
- Soft delete controlado por coluna `status` (ex.: `baixado`) para bens.
- Logs temporais automáticos com timestamps (`data_criacao`, `data_atualizacao`).

## 4. Módulos Funcionais

### 4.1 Autenticação & Gestão de Usuários
- Rotas `POST /api/auth/login`, `POST /api/auth/register` e `POST /api/auth/alterar-senha-temporaria` (`src/routes/authRoutes.ts`).
- Controle total de usuários via `UsuarioController` com CRUD, reativação e listagem por setor (`src/controllers/UsuarioController.ts`).
- Serviços asseguram validação de email único, vínculo com setor existente e gestão de senhas (`src/services/UsuarioService.ts`).

### 4.2 Gestão de Patrimônio
- `BemController` expõe listagem, criação (tangível/intangível), atualização, baixa e exclusão (`src/controllers/BemController.ts`).
- `BemService` encapsula checagens de dependências, estatísticas e exclusão em massa com auditoria (`src/services/BemService.ts`).
- `BemRepository` agrega consultas especializadas (por local, setor, status, dashboards) e operações de importação (`src/repositories/BemRepository.ts`).

### 4.3 Locais e Setores
- Controllers e services respectivos (`src/controllers/LocalController.ts`, `src/controllers/SetorController.ts`) garantem consistência de nomes, vínculos e impedem exclusões com dependências.
- Repositórios (`src/repositories/LocalRepository.ts`, `src/repositories/SetorRepository.ts`) expõem agregados e contagens.

### 4.4 Categorias e Gestão de Imagens
- `CategoriaController` mantém CRUD, contagem de bens e upload/remover imagens via `multer` (`src/config/upload.ts`).
- `CategoriaService` valida unicidade de nome/código e manipula campos de imagem sequenciais.

### 4.5 Transferências de Bens
- `TransferenciaBemController` oferece execução direta, consultas por filtros e estatísticas (`src/controllers/TransferenciaBemController.ts`).
- `TransferenciaBemService` impõe regras (apenas admins, bem ativo, locais distintos) e atualiza o local do bem durante a transferência.
- `TransferenciaBemRepository` entrega consultas detalhadas com joins e agregados (`src/repositories/TransferenciaBemRepository.ts`).
- Documentação funcional consolidada em `TRANSFERENCIAS.md`.

### 4.6 Importação em Lote
- Endpoint dedicado em `src/routes/importacaoLoteRoutes.ts` com escopo exclusivo para administradores.
- Controller valida estrutura e delega ao service (`src/controllers/ImportacaoLoteController.ts`).
- Service realiza validação prévia, auto-criação de setores/locais/categorias, detecção de duplicatas e estatísticas (`src/services/ImportacaoLoteService.ts`).
- Resumo de migração do módulo em `RESUMO_MUDANCAS.md`; API detalhada em `API_IMPORTACAO_LOTE.md` (se disponível no workspace).

### 4.7 Operações Críticas
- Exclusão em massa de bens (`DELETE /api/bens/excluir-todos`) documentada em `RESUMO_EXCLUSAO_MASSA.md`.
- Scripts de suporte a auditoria/testes no diretório `src/scripts` (ex.: `testExcluirTodosBens.ts`, `testTransferencias.ts`).

## 5. Rotas e Segurança

### 5.1 Rotas Públicas (`src/routes/publicRoutes.ts`)
- Health check (`GET /healthz`) e rota raiz (`GET /`).
- Endpoints de bens, categorias, locais e histórico público de transferências.
- Proxy para dados abertos do governo com controle de timeout e logs.

### 5.2 Rotas Protegidas (`src/routes/protectedRoutes.ts`)
- Agrupa CRUD de bens, categorias, locais e estatísticas restritas a *admin*.
- Inclui o módulo de transferências (`router.use(transferenciasRoutes)`) e importação em lote.

### 5.3 Middlewares
- `autenticar`: valida token, injeta `req.user` normalizado.
- `autorizarPerfil`: restringe a perfis específicos.
- `errorHandler` e `notFoundHandler`: tratam respostas consistentes.

## 6. Persistência e Infraestrutura

### 6.1 Banco de Dados
- Configuração centralizada em `src/config/database.ts`; `migrationsRun` default true em produção para aplicar migrations automaticamente.
- Estrutura de migrations incremental (`src/migrations`) com datas ordenadas e responsabilidades claras (criação de tabelas, ajustes de índices, alterações de estrutura).

### 6.2 Armazenamento de Arquivos
- Diretórios de upload configuráveis via `CONFIG.UPLOAD_DIR`; fallback para `uploads/` local.
- Imagens de bens foram migradas para categorias para reduzir redundância (`src/config/upload.ts`, `BemService` comentários).

### 6.3 Scripts Operacionais
- `npm run setup`: instala dependências, build, roda migrations e seed.
- Scripts específicos em `src/scripts` para criar admin, testar conexão, popular dados e simular fluxos.
- Documentação operacional em `SCRIPTS.md` e `PRODUCTION.md`.

### 6.4 Deploy Automatizado
- Pipeline Bitbucket (`bitbucket-pipelines.yml`) executa deploy na branch `main` com PM2 e health checks via SSH.
- `ecosystem.config.js` define processo PM2, limites de memória e logs consolidados.
- Após deploy, o pipeline valida `/healthz`, `/api/categorias` e `/api/locais` para garantir disponibilidade.

## 7. Fases de Desenvolvimento

1. **Planejamento & Setup (Fase Inicial)**
   - Definição da stack, configuração TypeScript, TypeORM e dotenv.
   - Criação das bases de entidades, migrations iniciais e scripts de bootstrap.

2. **Módulos Fundamentais (Fase de Construção)**
   - Implementação de autenticação JWT e perfis.
   - CRUD completo de usuários, setores, locais, categorias e bens.
   - Upload e gestão de imagens em categorias.

3. **Rastreabilidade e Auditoria (Fase de Evolução)**
   - Introdução do sistema simplificado de transferências (`TRANSFERENCIAS.md`).
   - Estatísticas agregadas para dashboards e painéis (`BemService.obterPainelEstatisticas`).
   - Log e auditoria em operações críticas (ex.: exclusão em massa, transferências).

4. **Escalabilidade de Dados (Fase de Integração)**
   - Descontinuação do parsing de PDFs; criação do módulo de importação em lote.
   - Auto-criação de relacionamentos e validação de duplicatas (`ImportacaoLoteService`).
   - Documentação dos impactos em `RESUMO_MUDANCAS.md`.

5. **Operação & DevOps (Fase de Estabilização)**
   - Automação de deploy com Bitbucket Pipelines e PM2 (`bitbucket-pipelines.yml`).
   - Scripts de monitoramento, backup e troubleshooting (`PRODUCTION.md`).
   - Criação de scripts de teste e manutenção (`src/scripts`).

## 8. Qualidade, Testes e Observabilidade

- **Testes Manuais Assistidos**: scripts de inspeção (`testConnection.ts`, `testTransferencias.ts`, `testImportacaoLote.ts`).
- **Auditoria**: logs explícitos em exclusão em massa e exclusão cascata (`BemController.excluirTodosBens`, `BemController.excluirBemComCascade`).
- **Health Check**: endpoint `/healthz` retorna status e ambiente (`src/index.ts`).
- **Logs de Acesso**: pipeline registra `pm2 status`, `pm2 logs` e health checks pós deploy.
- **Documentação de processos críticos**: `RESUMO_EXCLUSAO_MASSA.md`, `TRANSFERENCIAS.md`, `SCRIPTS.md`.

## 9. Pontos de Atenção e Melhorias Futuras

- Investigar automatização de limpeza de imagens órfãs após exclusões.
- Expandir cobertura de testes automatizados, hoje limitada a scripts manuais.
- Avaliar monitoramento centralizado (ex.: Prometheus, ELK) além dos logs PM2.
- Considerar refresh tokens ou rotação de chaves JWT para ambientes de produção.
- Explorar *feature flags* para introdução de novos fluxos sem interrupções.

## 10. Conclusão

O PatrimônioUEG alcançou os objetivos propostos: oferecer um backend robusto, seguro e escalável para gestão patrimonial, com fluxos de transferência auditáveis, importação em massa inteligente, dashboards de apoio à decisão e automação de deploy confiável. A arquitetura modular facilita futuras expansões, enquanto a documentação operacional garante continuidade do time e observabilidade em produção. O projeto encontra-se pronto para manutenção evolutiva e integração com interfaces web ou mobile.
