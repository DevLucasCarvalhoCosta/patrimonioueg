# 🏛️ PatrimônioUEG - Sistema de Gestão de Patrimônio

Sistema completo de backend para gestão de patrimônio da UEG com autenticação, controle de acesso, gestão de bens e **sistema avançado de transferências**.

## 🚀 Funcionalidades Principais

### **Autenticação e Autorização**
- ✅ **Autenticação JWT** - Login seguro com tokens
- ✅ **Autorização por perfil** - Controle de acesso (admin/local)
- ✅ **Criptografia de senhas** - Bcrypt para segurança
- ✅ **Middleware de proteção** - Rotas protegidas

### **Gestão de Patrimônio**
- ✅ **Gestão de Bens** - Tangíveis e Intangíveis
- ✅ **Controle de Locais** - Organização por setores
- ✅ **Categorização** - Classificação dos bens
- ✅ **Upload de Imagens** - Até 3 fotos por bem
- ✅ **Relatórios e Estatísticas** - Dashboards completos

### **🔄 Sistema de Transferências** ⭐ **NOVO**
- ✅ **Solicitação de Transferência** - Qualquer usuário pode solicitar
- ✅ **Fluxo de Aprovação** - Administradores aprovam/rejeitam
- ✅ **Execução Controlada** - Transferência física rastreada
- ✅ **Histórico Completo** - Rastreabilidade total dos bens
- ✅ **Auditoria Avançada** - Logs detalhados de movimentação

## 🧱 Stack Tecnológica

- **Node.js + Express** - Backend framework
- **TypeScript** - Tipagem estática
- **TypeORM** - ORM para PostgreSQL
- **PostgreSQL** - Banco de dados relacional
- **JWT** - Autenticação segura
- **Bcrypt** - Criptografia de senhas
- **Multer** - Upload de arquivos
- **Dotenv** - Variáveis de ambiente

## 📁 Estrutura do Projeto

```
src/
├── auth/              # Serviços de autenticação
├── config/            # Configurações (banco, upload)
├── controllers/       # Controllers (MVC)
├── entities/          # Entidades do banco
├── middlewares/       # Middlewares de auth
├── migrations/        # Migrações do banco
├── repositories/      # Camada de acesso a dados
├── routes/            # Rotas da API
├── services/          # Serviços de negócio
├── scripts/           # Scripts de setup
├── types/             # Tipos TypeScript
└── index.ts           # Arquivo principal
```

## 🔄 Sistema de Transferências

O sistema inclui um **módulo avançado de transferências** que permite:

- **Solicitação**: Usuários podem solicitar movimentação de bens
- **Aprovação**: Administradores controlam o fluxo de aprovação
- **Execução**: Transferência física é registrada no sistema
- **Auditoria**: Histórico completo de todas as movimentações
- **Relatórios**: Estatísticas e análises de transferências

📖 **[Ver documentação completa das transferências](TRANSFERENCIAS.md)**

## ⚙️ Configuração

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar ambiente
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
PORT=3000
JWT_SECRET=seu_jwt_secret_muito_seguro_aqui
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha_aqui
DB_DATABASE=patrimonioueg
```

### 3. Configurar PostgreSQL
Certifique-se de que o PostgreSQL está rodando e crie o banco:
```sql
CREATE DATABASE patrimonioueg;
```

### 4. Executar o servidor
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

## 🔐 Perfis de Usuário

### Admin
- Acesso total ao sistema
- Pode ver lista de usuários
- Acesso a dados restritos

### Local
- Acesso limitado
- Pode ver apenas área local
- Sem acesso administrativo

## 📋 Endpoints da API

### Autenticação
```http
POST /api/auth/register
POST /api/auth/login
```

### Rotas Protegidas
```http
GET  /api/perfil              # Todos os usuários autenticados
GET  /api/admin/usuarios      # Apenas admin
GET  /api/dados-restritos     # Apenas admin
GET  /api/area-local          # Apenas local
```

## 🧪 Exemplo de Uso

### 1. Cadastrar usuário admin
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Admin Sistema",
    "cargo": "Administrador",
    "email": "admin@ueg.br",
    "senha": "admin123",
    "telefone": "(62) 99999-9999",
    "cod_setor": 1,
    "perfil": "admin"
  }'
```

### 2. Fazer login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@ueg.br",
    "senha": "admin123"
  }'
```

### 3. Acessar rota protegida
```bash
curl -X GET http://localhost:3000/api/perfil \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 🔒 Segurança

- Senhas criptografadas com bcrypt
- Tokens JWT com expiração
- Middleware de autenticação
- Validação de perfis
- Headers de autorização

## 📦 Deploy

O projeto está configurado para deploy no Bitbucket Pipelines:
- Build automático
- Deploy no servidor
- Restart do PM2

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto é propriedade da Universidade Estadual de Goiás (UEG).
