# 🚀 Instalação Rápida - PatrimônioUEG

## 📋 Pré-requisitos
- Node.js 20+ 
- PostgreSQL
- Git

## ⚡ Instalação Automática

### Windows
```bash
# Clone o repositório
git clone https://bitbucket.org/patrimonioueg/patrimonioueg.git
cd patrimonioueg

# Execute o instalador
./install.bat
```

### Linux/Mac
```bash
# Clone o repositório  
git clone https://bitbucket.org/patrimonioueg/patrimonioueg.git
cd patrimonioueg

# Torne o script executável e execute
chmod +x install.sh
./install.sh
```

### PowerShell (Windows)
```powershell
# Clone o repositório
git clone https://bitbucket.org/patrimonioueg/patrimonioueg.git
cd patrimonioueg

# Execute o instalador PowerShell
PowerShell -ExecutionPolicy Bypass -File install.ps1
```

## 🔧 Setup Completo (Linux/Mac)
Para configuração completa automática incluindo banco:

```bash
chmod +x setup.sh
./setup.sh
```

## 📦 Instalação Manual

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar ambiente
```bash
cp .env.example .env
# Editar .env com suas configurações
```

### 3. Build e criar admin
```bash
npm run build
npm run create-admin
```

### 4. Iniciar aplicação
```bash
npm run dev
```

## 🧪 Testar Instalação

### Verificar se está funcionando
```bash
curl http://localhost:3000
```

### Testar login admin
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ueg.br","senha":"admin123"}'
```

## 🆘 Solução de Problemas

### Erro: Node.js não encontrado
- Instale Node.js 20+ de https://nodejs.org/

### Erro: PostgreSQL não conecta
- Verifique se PostgreSQL está rodando
- Confira credenciais no arquivo `.env`
- Crie o banco: `CREATE DATABASE patrimonioueg;`

### Erro: Permissão negada (Linux/Mac)
```bash
chmod +x install.sh
chmod +x setup.sh
```

### Scripts disponíveis
```bash
npm run dev          # Iniciar em desenvolvimento
npm run build        # Build do projeto  
npm run start        # Iniciar em produção
npm run create-admin # Criar usuário admin
npm run setup        # Setup completo
```

## 📚 Próximos Passos
1. Leia o `README.md` principal
2. Veja exemplos em `API_EXAMPLES.md`  
3. Instruções de deploy em `DEPLOY.md`
