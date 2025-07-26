# 🔧 Scripts de Instalação - PatrimônioUEG

## 📋 Scripts Disponíveis

### 🪟 Windows

#### 1. Batch Script (`install.bat`)
```cmd
git clone https://bitbucket.org/patrimonioueg/patrimonioueg.git
cd patrimonioueg
install.bat
```

#### 2. PowerShell Script (`install.ps1`)
```powershell
git clone https://bitbucket.org/patrimonioueg/patrimonioueg.git
cd patrimonioueg
PowerShell -ExecutionPolicy Bypass -File install.ps1
```

### 🐧 Linux/Mac

#### 1. Basic Install (`install.sh`)
```bash
git clone https://bitbucket.org/patrimonioueg/patrimonioueg.git
cd patrimonioueg
chmod +x install.sh
./install.sh
```

#### 2. Complete Setup (`setup.sh`)
```bash
git clone https://bitbucket.org/patrimonioueg/patrimonioueg.git
cd patrimonioueg
chmod +x setup.sh
./setup.sh
```

## ⚙️ O que cada script faz

### `install.bat` / `install.sh` / `install.ps1`
- ✅ Verifica Node.js e npm
- ✅ Instala dependências do projeto
- ✅ Cria arquivo .env (se não existir)
- ✅ Verifica PostgreSQL (opcional)
- ✅ Testa build do projeto
- ✅ Exibe próximos passos

### `setup.sh` (Linux/Mac apenas)
- ✅ Executa instalação básica
- ✅ Configura banco de dados interativo
- ✅ Cria arquivo .env personalizado
- ✅ Cria banco PostgreSQL
- ✅ Cria usuário admin inicial
- ✅ Testa a aplicação

## 🚀 Scripts NPM Adicionais

```bash
npm run setup           # Instala + build + cria admin
npm run test-connection # Testa conexão com banco
npm run create-admin    # Cria usuário admin
npm run dev            # Inicia desenvolvimento
npm run build          # Build do projeto
npm run start          # Inicia produção
```

## 🎯 Escolha o script ideal

### Para desenvolvimento rápido
```bash
./install.sh    # ou install.bat no Windows
npm run setup
```

### Para configuração completa (Linux/Mac)
```bash
./setup.sh
```

### Para ambientes de produção
```bash
./install.sh
# Configure .env manualmente
npm run build
npm run create-admin
```

## 🔍 Verificação pós-instalação

### 1. Testar API
```bash
curl http://localhost:3000
```

### 2. Testar autenticação
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ueg.br","senha":"admin123"}'
```

### 3. Verificar estrutura
```
✅ node_modules/
✅ dist/
✅ .env
✅ Banco PostgreSQL criado
✅ Usuário admin criado
```

## 🛠️ Customização

### Modificar scripts
Os scripts estão bem comentados e podem ser modificados conforme necessário:
- Alterar versões de dependências
- Adicionar verificações específicas
- Personalizar mensagens
- Incluir outras ferramentas

### Variáveis de ambiente
Configure no arquivo `.env`:
```env
PORT=3000
JWT_SECRET=seu_secret
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha
DB_DATABASE=patrimonioueg
```

## 🆘 Resolução de Problemas

### Script não executa (Linux/Mac)
```bash
chmod +x install.sh
chmod +x setup.sh
```

### PowerShell bloqueado (Windows)
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Node.js não encontrado
- Instale de https://nodejs.org/
- Reinicie o terminal
- Verifique com `node --version`

### PostgreSQL não conecta
- Verifique se está rodando
- Confirme credenciais no .env
- Teste com `psql -U postgres`

### Build falha
- Verifique erros TypeScript
- Confirme dependências instaladas
- Execute `npm install` novamente

## 📱 Contato e Suporte

Para problemas com os scripts:
1. Verifique os logs de erro completos
2. Confirme pré-requisitos instalados
3. Teste comandos manualmente
4. Consulte documentação adicional em:
   - README.md
   - DEPLOY.md
   - API_EXAMPLES.md
