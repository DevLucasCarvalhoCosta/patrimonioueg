# PatrimônioUEG API

Sistema de gestão de patrimônio desenvolvido para a Universidade Estadual de Goiás.

## Stack

- Node.js + Express
- TypeScript
- TypeORM + PostgreSQL
- JWT Authentication
- Multer (uploads)
- Zod (validação)

## Requisitos

- Node.js 18+
- PostgreSQL 14+

## Instalação

```bash
npm install
cp .env.example .env
```

Configure as variáveis de ambiente no arquivo `.env`:

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_here
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=patrimonioueg
```

## Comandos

```bash
npm run dev              # Desenvolvimento
npm run build            # Build
npm start                # Produção
npm run migration:run    # Rodar migrações
npm run migration:revert # Reverter migração
npm run seed             # Popular dados iniciais
npm run create-admin     # Criar usuário admin
```

## Estrutura

```
src/
├── auth/           # Serviços de autenticação
├── config/         # Configurações
├── controllers/    # Controllers
├── entities/       # Entidades TypeORM
├── middlewares/    # Middlewares
├── migrations/     # Migrações do banco
├── repositories/   # Repositórios
├── routes/         # Rotas da API
├── services/       # Serviços de negócio
├── types/          # Tipos TypeScript
├── utils/          # Utilitários
└── index.ts        # Entrada da aplicação
```

## API

### Autenticação

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Registro |
| POST | /api/auth/alterar-senha-temporaria | Alterar senha temporária |

### Bens

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /api/bens | Listar bens |
| GET | /api/bens/:cod_bem | Obter bem |
| POST | /api/bens/tangivel | Criar bem tangível |
| POST | /api/bens/intangivel | Criar bem intangível |
| PUT | /api/bens/:cod_bem | Atualizar bem |
| DELETE | /api/bens/:cod_bem | Excluir bem |

### Transferências

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /api/transferencias/executar | Executar transferência |
| GET | /api/transferencias | Listar transferências |
| GET | /api/transferencias/:cod_transferencia | Obter transferência |
| GET | /api/transferencias/bem/:cod_bem | Histórico do bem |

### Categorias, Locais, Setores

Endpoints CRUD padrão disponíveis para cada recurso.

## Licença

MIT
