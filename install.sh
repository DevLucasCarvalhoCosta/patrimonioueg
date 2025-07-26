#!/bin/bash

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}===============================================${NC}"
echo -e "${BLUE}🚀 PatrimônioUEG - Script de Instalação${NC}"
echo -e "${BLUE}===============================================${NC}"
echo

# Verificar se Node.js está instalado
echo -e "${GREEN}✅ Verificando Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não encontrado!${NC}"
    echo -e "${YELLOW}📋 Por favor, instale o Node.js 20+ de: https://nodejs.org/${NC}"
    exit 1
else
    echo -e "${GREEN}✅ Node.js encontrado:${NC} $(node --version)"
fi
echo

# Verificar se npm está disponível
echo -e "${GREEN}✅ Verificando npm...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm não encontrado!${NC}"
    exit 1
else
    echo -e "${GREEN}✅ npm encontrado:${NC} $(npm --version)"
fi
echo

# Instalar dependências
echo -e "${BLUE}📦 Instalando dependências...${NC}"
echo -e "${YELLOW}⏳ Aguarde, isso pode levar alguns minutos...${NC}"
if npm install; then
    echo -e "${GREEN}✅ Dependências instaladas com sucesso!${NC}"
else
    echo -e "${RED}❌ Erro ao instalar dependências!${NC}"
    exit 1
fi
echo

# Criar arquivo .env se não existir
if [ ! -f .env ]; then
    echo -e "${BLUE}📝 Criando arquivo .env...${NC}"
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ Arquivo .env criado!${NC}"
        echo -e "${YELLOW}⚠️  LEMBRE-SE: Configure o arquivo .env com suas credenciais!${NC}"
    else
        echo -e "${YELLOW}⚠️  Arquivo .env.example não encontrado!${NC}"
        echo -e "${YELLOW}📋 Você precisará criar o arquivo .env manualmente.${NC}"
    fi
else
    echo -e "${GREEN}✅ Arquivo .env já existe.${NC}"
fi
echo

# Verificar se PostgreSQL está acessível (opcional)
echo -e "${BLUE}🔍 Verificando PostgreSQL...${NC}"
if command -v pg_isready &> /dev/null; then
    if pg_isready &> /dev/null; then
        echo -e "${GREEN}✅ PostgreSQL está acessível!${NC}"
    else
        echo -e "${YELLOW}⚠️  PostgreSQL não está rodando.${NC}"
        echo -e "${YELLOW}📋 Certifique-se de iniciar o PostgreSQL antes de usar a aplicação.${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  PostgreSQL não está instalado ou não está no PATH.${NC}"
    echo -e "${YELLOW}📋 Instale o PostgreSQL e configure as credenciais no arquivo .env${NC}"
fi
echo

# Testar build
echo -e "${BLUE}🔨 Testando build do projeto...${NC}"
if npm run build; then
    echo -e "${GREEN}✅ Build realizado com sucesso!${NC}"
else
    echo -e "${RED}❌ Erro no build do projeto!${NC}"
    echo -e "${YELLOW}📋 Verifique os erros acima e corrija antes de continuar.${NC}"
    exit 1
fi
echo

echo -e "${GREEN}===============================================${NC}"
echo -e "${GREEN}🎉 INSTALAÇÃO CONCLUÍDA COM SUCESSO!${NC}"
echo -e "${GREEN}===============================================${NC}"
echo
echo -e "${BLUE}📋 Próximos passos:${NC}"
echo -e "1. Configure o arquivo .env com suas credenciais"
echo -e "2. Crie o banco de dados PostgreSQL"
echo -e "3. Execute: ${YELLOW}npm run create-admin${NC} (para criar usuário admin)"
echo -e "4. Execute: ${YELLOW}npm run dev${NC} (para iniciar o servidor)"
echo
echo -e "${BLUE}📚 Documentação disponível em:${NC}"
echo -e "- README.md"
echo -e "- API_EXAMPLES.md"
echo -e "- DEPLOY.md"
echo
