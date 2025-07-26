# 🚀 Guia de Deploy - PatrimônioUEG

## 📋 Pré-requisitos

1. **PostgreSQL** instalado e rodando
2. **Node.js 20+** instalado
3. **PM2** para gerenciamento de processos
4. Arquivo `.env` configurado

## ⚙️ Configuração do Ambiente

### 1. Criar arquivo .env
```bash
cp .env.example .env
```

### 2. Configurar variáveis de ambiente
```env
PORT=3000
JWT_SECRET=seu_jwt_secret_muito_seguro_aqui_em_producao
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha_postgres
DB_DATABASE=patrimonioueg
```

### 3. Criar banco de dados
```sql
-- No PostgreSQL
CREATE DATABASE patrimonioueg;
CREATE USER patrimonio_user WITH PASSWORD 'senha_forte';
GRANT ALL PRIVILEGES ON DATABASE patrimonioueg TO patrimonio_user;
```

## 🔧 Deploy Manual

### 1. Instalar dependências
```bash
npm install
```

### 2. Build do projeto
```bash
npm run build
```

### 3. Criar usuário admin inicial (opcional)
```bash
npm run create-admin
```

### 4. Iniciar aplicação
```bash
# Com PM2 (recomendado)
pm2 start dist/index.js --name "patrimonioueg"

# Ou direto
npm start
```

## 🤖 Deploy Automático (Bitbucket Pipelines)

O deploy automático já está configurado no arquivo `bitbucket-pipelines.yml`.

### Variáveis necessárias no Bitbucket:
- `SSH_KEY`: Chave SSH privada para acesso ao servidor

### Processo automático:
1. Git push para branch `main`
2. Pipeline executa automaticamente
3. Conecta via SSH no servidor
4. Faz git pull
5. Instala dependências
6. Build do projeto
7. Restart do PM2

## 🔍 Verificação do Deploy

### 1. Testar se a API está rodando
```bash
curl http://localhost:3000/
```

### 2. Testar criação de usuário
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Teste",
    "cargo": "Testador",
    "email": "teste@ueg.br",
    "senha": "123456",
    "telefone": "(62) 99999-9999",
    "cod_setor": 1,
    "perfil": "local"
  }'
```

### 3. Testar login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@ueg.br",
    "senha": "admin123"
  }'
```

## 🔒 Segurança em Produção

### 1. Alterar senhas padrão
- Senha do usuário admin
- JWT_SECRET no .env
- Senha do banco de dados

### 2. Configurar HTTPS
- Use proxy reverso (nginx)
- Certificado SSL

### 3. Firewall
- Abrir apenas portas necessárias
- Restringir acesso SSH

## 📊 Monitoramento

### PM2 Commands
```bash
pm2 status                 # Ver status
pm2 logs patrimonioueg     # Ver logs
pm2 restart patrimonioueg  # Reiniciar
pm2 stop patrimonioueg     # Parar
pm2 delete patrimonioueg   # Remover
```

### Logs da aplicação
```bash
pm2 logs patrimonioueg --lines 100
```

## 🆘 Solução de Problemas

### Erro de conexão com banco
1. Verificar se PostgreSQL está rodando
2. Conferir credenciais no .env
3. Testar conexão manual

### Erro de permissão SSH
1. Verificar chave SSH no Bitbucket
2. Testar conexão manual
3. Verificar permissões da chave

### Aplicação não inicia
1. Verificar logs do PM2
2. Conferir se a porta está livre
3. Verificar dependências instaladas

## 📞 Suporte

Para problemas técnicos, verificar:
1. Logs da aplicação
2. Status dos serviços
3. Configurações de ambiente
