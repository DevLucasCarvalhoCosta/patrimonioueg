#!/bin/bash

# PatrimônioUEG - Script de Setup Completo
# Este script instala dependências, configura o banco e cria o usuário admin

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}===============================================${NC}"
echo -e "${BLUE}🚀 PatrimônioUEG - Setup Completo${NC}"
echo -e "${BLUE}===============================================${NC}"
echo

# Função para ler input do usuário
read_input() {
    read -p "$1: " value
    echo $value
}

# Executar instalação básica primeiro
if [ -f "./install.sh" ]; then
    echo -e "${BLUE}📦 Executando instalação básica...${NC}"
    ./install.sh
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Erro na instalação básica!${NC}"
        exit 1
    fi
else
    echo -e "${RED}❌ Arquivo install.sh não encontrado!${NC}"
    exit 1
fi

echo
echo -e "${BLUE}🔧 Configuração Avançada${NC}"
echo -e "${YELLOW}Vamos configurar o banco de dados e variáveis de ambiente...${NC}"
echo

# Coletar informações do banco de dados
echo -e "${BLUE}📋 Configuração do PostgreSQL:${NC}"
DB_HOST=$(read_input "Host do banco (localhost)")
DB_HOST=${DB_HOST:-localhost}

DB_PORT=$(read_input "Porta do banco (5432)")
DB_PORT=${DB_PORT:-5432}

DB_NAME=$(read_input "Nome do banco (patrimonioueg)")
DB_NAME=${DB_NAME:-patrimonioueg}

DB_USER=$(read_input "Usuário do banco (postgres)")
DB_USER=${DB_USER:-postgres}

DB_PASS=$(read_input "Senha do banco")

JWT_SECRET=$(read_input "JWT Secret (deixe vazio para gerar automaticamente)")
if [ -z "$JWT_SECRET" ]; then
    JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || date +%s | sha256sum | base64 | head -c 32)
fi

# Criar arquivo .env personalizado
echo -e "${BLUE}📝 Criando arquivo .env personalizado...${NC}"
cat > .env << EOF
# Configurações do Servidor
PORT=3000

# JWT
JWT_SECRET=$JWT_SECRET

# Banco de Dados PostgreSQL
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_USERNAME=$DB_USER
DB_PASSWORD=$DB_PASS
DB_DATABASE=$DB_NAME
EOF

echo -e "${GREEN}✅ Arquivo .env criado com sucesso!${NC}"
echo

# Tentar criar o banco de dados
echo -e "${BLUE}🗄️  Criando banco de dados...${NC}"
if command -v psql &> /dev/null; then
    echo -e "${YELLOW}⏳ Tentando criar banco '$DB_NAME'...${NC}"
    PGPASSWORD=$DB_PASS createdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Banco de dados '$DB_NAME' criado com sucesso!${NC}"
    else
        echo -e "${YELLOW}⚠️  Banco já existe ou erro na criação (isso é normal se já estiver criado)${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  psql não encontrado. Crie o banco manualmente:${NC}"
    echo -e "${YELLOW}   CREATE DATABASE $DB_NAME;${NC}"
fi
echo

# Criar usuário admin
echo -e "${BLUE}👤 Criando usuário administrador...${NC}"
if npm run create-admin; then
    echo -e "${GREEN}✅ Usuário admin criado com sucesso!${NC}"
    echo -e "${YELLOW}📧 Email: admin@ueg.br${NC}"
    echo -e "${YELLOW}🔑 Senha: admin123${NC}"
    echo -e "${RED}⚠️  ALTERE A SENHA APÓS O PRIMEIRO LOGIN!${NC}"
else
    echo -e "${YELLOW}⚠️  Erro ao criar usuário admin (talvez já exista)${NC}"
fi
echo

# Testar conexão
echo -e "${BLUE}🧪 Testando aplicação...${NC}"
echo -e "${YELLOW}⏳ Iniciando servidor de teste por 5 segundos...${NC}"
timeout 5s npm run dev &>/dev/null &
TEST_PID=$!
sleep 2

if curl -s http://localhost:3000 | grep -q "🚀"; then
    echo -e "${GREEN}✅ Aplicação está funcionando corretamente!${NC}"
else
    echo -e "${YELLOW}⚠️  Não foi possível testar a aplicação automaticamente.${NC}"
fi

# Parar o teste
kill $TEST_PID 2>/dev/null

echo
echo -e "${GREEN}===============================================${NC}"
echo -e "${GREEN}🎉 SETUP COMPLETO FINALIZADO!${NC}"
echo -e "${GREEN}===============================================${NC}"
echo
echo -e "${BLUE}🚀 Para iniciar a aplicação:${NC}"
echo -e "${YELLOW}   npm run dev${NC}"
echo
echo -e "${BLUE}🔗 URLs importantes:${NC}"
echo -e "   API: http://localhost:3000"
echo -e "   Login: POST http://localhost:3000/api/auth/login"
echo -e "   Docs: Ver arquivos README.md e API_EXAMPLES.md"
echo
